'use strict'

const db = require('../db/pool')
const purchaseModel = require('../models/purchase.model')
const purchasesRepo = require('../repositories/purchases.repo')
const purchaseItemsRepo = require('../repositories/purchase-items.repo')
const itemsRepo = require('../repositories/items.repo')
const { ValidationError, NotFoundError, ConflictError } = require('../models/errors')
const { isUuid } = require('../models/constants')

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

      const purchase = await purchasesRepo.create(
        {
          familyId,
          storeName: data.storeName,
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
    purchaseItemsRepo.listByPurchase(purchase.id),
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
  getStartContext,
  getOpenSummary,
  startPurchase,
  getPurchase,
  saveItemState,
  finishPurchase,
  cancelPurchase
}
