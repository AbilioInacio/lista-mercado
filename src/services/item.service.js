'use strict'

const itemModel = require('../models/item.model')
const categoriesRepo = require('../repositories/categories.repo')
const itemsRepo = require('../repositories/items.repo')
const { ValidationError, NotFoundError, ConflictError } = require('../models/errors')
const { PRIORITIES, UNITS, isUuid } = require('../models/constants')

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

/**
 * Normaliza os filtros da query string. Valores inválidos são ignorados,
 * nunca repassados ao banco (evita erro de cast de UUID).
 */
function normalizeFilters(query = {}) {
  const priority =
    query.priority === undefined || query.priority === null || query.priority === ''
      ? null
      : itemModel.parsePriority(query.priority)

  return {
    categoryId: isUuid(query.category) ? query.category : null,
    priority,
    authorId: isUuid(query.author) ? query.author : null
  }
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

async function ensureCategory(user, categoryId) {
  if (!categoryId) return null

  const category = await categoriesRepo.findById(categoryId, user.familyId)
  if (!category) {
    throw new ValidationError({
      categoryId: 'Escolha uma categoria válida da sua família.'
    })
  }
  return category
}

async function getBoard(user, query = {}) {
  const familyId = familyIdOf(user)
  const filters = normalizeFilters(query)

  const [items, categories, authors, pendingCount] = await Promise.all([
    itemsRepo.listPending(familyId, filters),
    categoriesRepo.listByFamily(familyId),
    itemsRepo.listAuthors(familyId),
    itemsRepo.countPending(familyId)
  ])

  return {
    groups: groupByCategory(items),
    categories,
    authors,
    pendingCount,
    visibleCount: items.length,
    filters: {
      ...filters,
      active: Boolean(filters.categoryId || filters.priority || filters.authorId)
    },
    units: UNITS,
    priorities: PRIORITIES
  }
}

async function getItem(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Item não encontrado.')

  const item = await itemsRepo.findById(id, familyId)
  if (!item) throw new NotFoundError('Item não encontrado.')

  return item
}

async function getItemForm(user, id) {
  const item = await getItem(user, id)
  const categories = await categoriesRepo.listByFamily(user.familyId)

  return {
    item,
    categories,
    values: valuesFromItem(item),
    units: UNITS,
    priorities: PRIORITIES
  }
}

async function createItem(user, input = {}) {
  const familyId = familyIdOf(user)
  const data = itemModel.validateItem(input)

  await ensureCategory(user, data.categoryId)

  return itemsRepo.create({
    familyId,
    name: data.name,
    categoryId: data.categoryId,
    priority: data.priority,
    quantity: data.quantity,
    unit: data.unit,
    notes: data.notes,
    createdBy: user.id
  })
}

async function updateItem(user, id, input = {}) {
  const item = await getItem(user, id)
  const data = itemModel.validateItem(input)

  await ensureCategory(user, data.categoryId)

  // O autor original nunca muda: created_by fica de fora do UPDATE.
  const updated = await itemsRepo.update(item.id, user.familyId, data)
  if (!updated) throw new NotFoundError('Item não encontrado.')

  return updated
}

async function removeItem(user, id) {
  const item = await getItem(user, id)
  const removed = await itemsRepo.remove(item.id, user.familyId)
  if (!removed) throw new NotFoundError('Item não encontrado.')

  return removed
}

/**
 * Reativa um item comprado sem perder histórico. Se já estiver na lista,
 * devolve o item com `changed: false` para a rota avisar sem erro.
 */
async function reactivateItem(user, id) {
  const item = await getItem(user, id)

  if (item.status === 'pending') {
    return { item, changed: false }
  }

  const updated = await itemsRepo.reactivate(item.id, user.familyId)
  if (updated) {
    return { item: updated, changed: true }
  }

  // Corrida: outra requisição pode ter reativado entre a leitura e o UPDATE.
  const current = await itemsRepo.findById(item.id, user.familyId)
  if (!current) throw new NotFoundError('Item não encontrado.')
  if (current.status === 'pending') {
    return { item: current, changed: false }
  }

  throw new ConflictError('Não foi possível reativar o item. Tente novamente.')
}

function emptyValues() {
  return {
    name: '',
    categoryId: '',
    priority: '2',
    quantity: '1',
    unit: 'un',
    notes: ''
  }
}

function valuesFromItem(item) {
  return {
    name: item.name,
    categoryId: item.categoryId || '',
    priority: String(item.priority),
    quantity: item.quantity,
    unit: item.unit,
    notes: item.notes || ''
  }
}

function valuesFromBody(body = {}) {
  return {
    name: body.name || '',
    categoryId: body.categoryId || '',
    priority: String(body.priority || '2'),
    quantity: body.quantity || '1',
    unit: body.unit || 'un',
    notes: body.notes || ''
  }
}

module.exports = {
  normalizeFilters,
  getBoard,
  getItem,
  getItemForm,
  createItem,
  updateItem,
  removeItem,
  reactivateItem,
  emptyValues,
  valuesFromItem,
  valuesFromBody
}
