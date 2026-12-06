'use strict'

const db = require('../db/pool')
const purchaseModel = require('../models/purchase.model')
const itemModel = require('../models/item.model')
const purchasesRepo = require('../repositories/purchases.repo')
const purchaseItemsRepo = require('../repositories/purchase-items.repo')
const itemsRepo = require('../repositories/items.repo')
const categoriesRepo = require('../repositories/categories.repo')
const reportsRepo = require('../repositories/reports.repo')
const storesRepo = require('../repositories/stores.repo')
const { ValidationError, NotFoundError, ConflictError } = require('../models/errors')
const { PRIORITIES, UNITS, isUuid } = require('../models/constants')

const CART_SITUATIONS = Object.freeze([
  { value: '', label: 'Todos' },
  { value: 'bought', label: 'No carrinho' },
  { value: 'not_bought', label: 'Não peguei' },
  { value: 'unmarked', label: 'A decidir' }
])

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

function groupByCategory(items) {
  const groups = []
  const index = new Map()

  for (const item of items) {
    const key = item.categoryId || 'sem-categoria'
    let group = index.get(key)

    if (!group) {
      group = {
        key,
        categoryId: item.categoryId,
        name: item.categoryName || 'Sem categoria',
        items: []
      }
      index.set(key, group)
      groups.push(group)
    }

    group.items.push(item)
  }

  return groups
}

/**
 * Normaliza os filtros do carrinho. Valores inválidos são ignorados,
 * nunca chegam ao banco (evita erro de cast de UUID).
 */
function normalizeCartFilters(query = {}) {
  const search = String(query.q === undefined || query.q === null ? '' : query.q)
    .trim()
    .slice(0, 80)
  const situationValue = String(query.situation || '')

  return {
    categoryId: isUuid(query.category) ? query.category : null,
    priority: [1, 2, 3].includes(Number(query.priority)) ? Number(query.priority) : null,
    authorId: isUuid(query.author) ? query.author : null,
    search: search || null,
    situation: ['bought', 'not_bought', 'unmarked'].includes(situationValue)
      ? situationValue
      : null
  }
}

function filtersActive(filters) {
  return Boolean(
    filters.categoryId ||
      filters.priority ||
      filters.authorId ||
      filters.search ||
      filters.situation
  )
}

/**
 * Valida todas as entradas do formulário em lote. O lote inteiro é rejeitado
 * se qualquer item for inválido, com erros mapeados por `itemId`.
 */
function validateCartEntries(entries) {
  const itemErrors = {}
  const validated = []

  for (const entry of entries) {
    try {
      validated.push({ ...purchaseModel.validateCartEntry(entry), itemId: entry.itemId })
    } catch (err) {
      if (err instanceof ValidationError) {
        itemErrors[entry.itemId] = err.fieldErrors
      } else {
        throw err
      }
    }
  }

  if (Object.keys(itemErrors).length > 0) {
    const error = new ValidationError({ form: 'Revise os itens destacados e salve novamente.' })
    error.itemErrors = itemErrors
    throw error
  }

  return validated
}

async function loadOpenCart(user, id, client = db) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Carrinho não encontrado.')

  const purchase = await purchasesRepo.findById(id, familyId, client)
  if (!purchase) throw new NotFoundError('Carrinho não encontrado.')
  if (purchase.status !== 'open') {
    throw new ConflictError('Este carrinho já foi finalizado.')
  }

  return purchase
}

async function getStartContext(user) {
  const familyId = familyIdOf(user)

  const [openPurchase, pendingCount] = await Promise.all([
    purchasesRepo.findOpenByFamily(familyId),
    itemsRepo.countPending(familyId)
  ])

  return { openPurchase, pendingCount }
}

async function getOpenSummary(user) {
  const familyId = familyIdOf(user)
  const purchase = await purchasesRepo.findOpenByFamily(familyId)

  if (!purchase) return null

  const summary = await purchaseItemsRepo.summary(purchase.id)
  return { ...purchase, summary }
}

/**
 * Abre o carrinho da família. Sem compra aberta, devolve a tela de início.
 * Com compra aberta, sincroniza itens novos e aplica os filtros.
 */
async function getCart(user, query = {}) {
  const familyId = familyIdOf(user)
  const filters = normalizeCartFilters(query)

  const [openPurchase, pendingCount, productSuggestions] = await Promise.all([
    purchasesRepo.findOpenByFamily(familyId),
    itemsRepo.countPending(familyId),
    reportsRepo.listProductSuggestions(familyId, '', 8)
  ])

  if (!openPurchase) {
    return {
      purchase: null,
      pendingCount,
      items: [],
      groups: [],
      summary: null,
      categories: [],
      authors: [],
      productSuggestions,
      filters: { ...filters, active: filtersActive(filters) },
      units: UNITS,
      priorities: PRIORITIES,
      situations: CART_SITUATIONS
    }
  }

  // Itens pendentes criados depois do início entram no carrinho ao reabrir.
  await purchaseItemsRepo.syncPending(openPurchase.id, familyId)

  const [items, summary, categories, authors] = await Promise.all([
    purchaseItemsRepo.listByPurchase(openPurchase.id, familyId, filters),
    purchaseItemsRepo.summary(openPurchase.id),
    categoriesRepo.listByFamily(familyId),
    itemsRepo.listAuthors(familyId)
  ])

  return {
    purchase: openPurchase,
    pendingCount,
    items,
    groups: groupByCategory(items),
    summary,
    categories,
    authors,
    productSuggestions,
    filters: { ...filters, active: filtersActive(filters) },
    units: UNITS,
    priorities: PRIORITIES,
    situations: CART_SITUATIONS
  }
}

async function startCart(user, input = {}) {
  return startPurchase(user, input)
}

/**
 * Salva todos os itens do carrinho em uma transação.
 * Erros de validação marcam `itemErrors` por item.
 */
async function saveCart(user, id, input = {}) {
  const familyId = familyIdOf(user)
  const purchase = await loadOpenCart(user, id)
  const entries = purchaseModel.entriesFromCartBody(input)
  const validated = validateCartEntries(entries)

  if (validated.length === 0) {
    const summary = await purchaseItemsRepo.summary(purchase.id)
    return { purchase, savedCount: 0, summary }
  }

  return db.withTransaction(async (client) => {
    const current = await purchasesRepo.findById(purchase.id, familyId, client)
    if (!current) throw new NotFoundError('Carrinho não encontrado.')
    if (current.status !== 'open') {
      throw new ConflictError('Este carrinho já foi finalizado.')
    }

    const { updated, missing } = await purchaseItemsRepo.updateBatch(
      current.id,
      familyId,
      validated,
      user.id,
      client
    )

    if (missing.length > 0) {
      throw new NotFoundError('Um dos itens não pertence mais a este carrinho.')
    }

    const summary = await purchaseItemsRepo.summary(current.id, client)
    return { purchase: current, savedCount: updated, summary }
  })
}

/**
 * Cria um item na lista da família e já o coloca no carrinho como “No carrinho”.
 * `atalho=1` exige apenas o nome (defaults) e não apaga valores já informados.
 * O preço só é gravado se vier preenchido no formulário.
 */
async function addItemToCart(user, id, input = {}) {
  const familyId = familyIdOf(user)
  const purchase = await loadOpenCart(user, id)
  const quick = ['1', 'true', 'on', 'sim', 'yes'].includes(
    String(input.atalho || '').toLowerCase()
  )
  const data = quick ? itemModel.validateQuickItem(input) : itemModel.validateItem(input)

  if (data.categoryId) {
    const category = await categoriesRepo.findById(data.categoryId, familyId)
    if (!category) {
      throw new ValidationError({
        categoryId: 'Escolha uma categoria válida da sua família.'
      })
    }
  }

  const entry = purchaseModel.validateCartEntry({
    bought: 'true',
    quantity: data.quantity,
    unit: data.unit,
    unitPrice: input.price,
    note: ''
  })

  return db.withTransaction(async (client) => {
    const current = await purchasesRepo.findById(purchase.id, familyId, client)
    if (!current) throw new NotFoundError('Carrinho não encontrado.')
    if (current.status !== 'open') {
      throw new ConflictError('Este carrinho já foi finalizado.')
    }

    const item = await itemsRepo.create(
      {
        familyId,
        name: data.name,
        productName: data.productName,
        brand: data.brand,
        isPackage: data.isPackage,
        packageQuantity: data.packageQuantity,
        packageUnit: data.packageUnit,
        categoryId: data.categoryId,
        priority: data.priority,
        quantity: data.quantity,
        unit: data.unit,
        notes: data.notes,
        createdBy: user.id
      },
      client
    )

    const line = await purchaseItemsRepo.addItem(
      {
        purchaseId: current.id,
        familyId,
        itemId: item.id,
        quantity: entry.quantity,
        unit: entry.unit,
        unitPrice: entry.unitPrice,
        price: entry.price,
        note: entry.note,
        updatedBy: user.id
      },
      client
    )

    if (!line) {
      throw new ConflictError('Não foi possível adicionar o item ao carrinho.')
    }

    const summary = await purchaseItemsRepo.summary(current.id, client)
    return { item, line, purchase: current, summary }
  })
}

/**
 * Atalho da linha: salva o lote enviado e marca aquele item como “No carrinho”.
 * Reaproveita `saveCart`, então os demais valores digitados também são salvos.
 */
async function markItemBought(user, purchaseId, itemId, body = {}) {
  if (!isUuid(itemId)) {
    throw new NotFoundError('Item não encontrado nesta compra.')
  }

  const ids = Array.isArray(body.itemId)
    ? body.itemId.slice()
    : body.itemId
      ? [body.itemId]
      : []
  if (!ids.includes(itemId)) ids.push(itemId)

  return saveCart(user, purchaseId, {
    ...body,
    itemId: ids,
    [`bought_${itemId}`]: 'true'
  })
}

/**
 * Salva o lote e finaliza na mesma transação. Só dá baixa nos itens
 * marcados como “No carrinho”.
 */
async function finishCart(user, id, input = {}) {
  const familyId = familyIdOf(user)
  const purchase = await loadOpenCart(user, id)
  const entries = purchaseModel.entriesFromCartBody(input)
  const validated = validateCartEntries(entries)

  return db.withTransaction(async (client) => {
    const current = await purchasesRepo.findById(purchase.id, familyId, client)
    if (!current) throw new NotFoundError('Carrinho não encontrado.')
    if (current.status !== 'open') {
      throw new ConflictError('Este carrinho já foi finalizado.')
    }

    if (validated.length > 0) {
      const { missing } = await purchaseItemsRepo.updateBatch(
        current.id,
        familyId,
        validated,
        user.id,
        client
      )
      if (missing.length > 0) {
        throw new NotFoundError('Um dos itens não pertence mais a este carrinho.')
      }
    }

    const finished = await purchasesRepo.finish(current.id, familyId, client)
    if (!finished) {
      throw new ConflictError('Não foi possível finalizar a compra. Tente novamente.')
    }

    await purchaseItemsRepo.markBoughtItems(current.id, familyId, client)
    const summary = await purchaseItemsRepo.summary(current.id, client)

    return { purchase: finished, summary, savedCount: validated.length }
  })
}

async function updateStore(user, id, input = {}) {
  const familyId = familyIdOf(user)
  const purchase = await loadOpenCart(user, id)
  const data = purchaseModel.validateStart({
    storeName: input.storeName,
    notes: purchase.notes || ''
  })

  return db.withTransaction(async (client) => {
    const store = await storesRepo.findOrCreate(familyId, data.storeName, client)
    const updated = await purchasesRepo.updateStore(
      purchase.id,
      familyId,
      store.name,
      store.id,
      client
    )

    if (!updated) {
      throw new ConflictError('Não foi possível alterar a loja. Tente novamente.')
    }

    return updated
  })
}

async function startPurchase(user, input = {}) {
  const familyId = familyIdOf(user)
  const data = purchaseModel.validateStart(input)

  try {
    return await db.withTransaction(async (client) => {
      const open = await purchasesRepo.findOpenByFamily(familyId, client)
      if (open) {
        throw new ConflictError(
          'Já existe uma compra aberta. Finalize ou cancele antes de iniciar outra.'
        )
      }

      const pendingCount = await itemsRepo.countPending(familyId, client)
      if (pendingCount === 0) {
        throw new ValidationError({
          form: 'Não há itens pendentes na lista. Adicione itens antes de ir ao mercado.'
        })
      }

      const store = await storesRepo.findOrCreate(familyId, data.storeName, client)

      const purchase = await purchasesRepo.create(
        {
          familyId,
          storeName: store.name,
          storeId: store.id,
          notes: data.notes,
          startedBy: user.id
        },
        client
      )

      await purchaseItemsRepo.syncPending(purchase.id, familyId, client)
      return purchase
    })
  } catch (err) {
    if (err.code === '23505' && err.constraint === 'purchases_one_open') {
      throw new ConflictError(
        'Já existe uma compra aberta. Finalize ou cancele antes de iniciar outra.'
      )
    }
    throw err
  }
}

async function getPurchase(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Compra não encontrada.')

  const purchase = await purchasesRepo.findById(id, familyId)
  if (!purchase) throw new NotFoundError('Compra não encontrada.')
  if (purchase.status !== 'open') {
    throw new ConflictError('Esta compra já foi finalizada.')
  }

  // Itens pendentes criados depois do início entram no checklist ao reabrir.
  await purchaseItemsRepo.syncPending(purchase.id, familyId)

  const [items, summary] = await Promise.all([
    purchaseItemsRepo.listByPurchase(purchase.id, familyId),
    purchaseItemsRepo.summary(purchase.id)
  ])

  return {
    purchase,
    items,
    groups: groupByCategory(items),
    summary
  }
}

async function saveItemState(user, purchaseId, itemId, input = {}) {
  const familyId = familyIdOf(user)

  if (!isUuid(purchaseId) || !isUuid(itemId)) {
    throw new NotFoundError('Compra ou item não encontrado.')
  }

  const purchase = await purchasesRepo.findById(purchaseId, familyId)
  if (!purchase) throw new NotFoundError('Compra não encontrada.')
  if (purchase.status !== 'open') {
    throw new ConflictError('Esta compra já foi finalizada.')
  }

  const data = purchaseModel.validateChecklistItem(input)

  const updated = await purchaseItemsRepo.updateState(
    purchase.id,
    familyId,
    itemId,
    { ...data, updatedBy: user.id }
  )

  if (!updated) {
    const current = await purchasesRepo.findById(purchaseId, familyId)
    if (!current) throw new NotFoundError('Compra não encontrada.')
    if (current.status !== 'open') {
      throw new ConflictError('Esta compra já foi finalizada.')
    }
    throw new NotFoundError('Item não encontrado nesta compra.')
  }

  return { purchase, item: updated }
}

async function finishPurchase(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Compra não encontrada.')

  return db.withTransaction(async (client) => {
    const purchase = await purchasesRepo.findById(id, familyId, client)
    if (!purchase) throw new NotFoundError('Compra não encontrada.')
    if (purchase.status !== 'open') {
      throw new ConflictError('Esta compra já foi finalizada.')
    }

    const finished = await purchasesRepo.finish(purchase.id, familyId, client)
    if (!finished) {
      throw new ConflictError('Não foi possível finalizar a compra. Tente novamente.')
    }

    await purchaseItemsRepo.markBoughtItems(purchase.id, familyId, client)
    const summary = await purchaseItemsRepo.summary(purchase.id, client)

    return { purchase: finished, summary }
  })
}

async function cancelPurchase(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Compra não encontrada.')

  const purchase = await purchasesRepo.findById(id, familyId)
  if (!purchase) throw new NotFoundError('Compra não encontrada.')
  if (purchase.status !== 'open') {
    throw new ConflictError('Esta compra já foi finalizada.')
  }

  const removed = await purchasesRepo.remove(purchase.id, familyId)
  if (!removed) {
    throw new ConflictError('Não foi possível cancelar a compra. Tente novamente.')
  }

  return purchase
}

module.exports = {
  CART_SITUATIONS,
  normalizeCartFilters,
  getStartContext,
  getOpenSummary,
  getCart,
  startCart,
  startPurchase,
  getPurchase,
  saveCart,
  addItemToCart,
  markItemBought,
  finishCart,
  updateStore,
  saveItemState,
  finishPurchase,
  cancelPurchase,
  cancelCart: cancelPurchase
}
