'use strict'

const { ValidationError } = require('./errors')
const itemModel = require('./item.model')
const { PURCHASE_LIMITS } = require('./constants')

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short'
})

function normalizeStoreName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizeNotes(value) {
  const notes = String(value || '').trim()
  return notes.length > 0 ? notes : null
}

/**
 * Preço é dinheiro: tratado como string com 2 casas, nunca float.
 * Aceita vírgula ou ponto e devolve a forma canônica "123.45".
 */
function parsePrice(value) {
  const cleaned = String(value === undefined || value === null ? '' : value)
    .trim()
    .replace(/^R\$\s*/i, '')
    .replace(/\s+/g, '')

  if (cleaned === '') return null

  // Aceita "1.234,56" (pt-BR) e "1234.56" (formulário/inglês).
  const raw = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned

  if (!/^\d{1,6}(\.\d{1,2})?$/.test(raw)) return null

  const [integerPart, decimalPart = ''] = raw.split('.')
  const integer = integerPart.replace(/^0+(?=\d)/, '')

  return `${integer}.${decimalPart.padEnd(2, '0')}`
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') return null

  const [integerPart, decimalPart = ''] = String(value).replace(',', '.').split('.')
  const integer = integerPart.replace(/^0+(?=\d)/, '')

  return `${integer},${decimalPart.padEnd(2, '0').slice(0, 2)}`
}

function parseBought(value) {
  if (value === undefined || value === null || value === '') return null

  const key = String(value).trim().toLowerCase()

  if (['true', '1', 'sim', 'comprado'].includes(key)) return true
  if (['false', '0', 'nao', 'não', 'não comprado'].includes(key)) return false

  return undefined
}

function validateStart(input = {}) {
  const errors = {}
  const storeName = normalizeStoreName(input.storeName)
  const notes = normalizeNotes(input.notes)

  if (storeName.length < PURCHASE_LIMITS.storeNameMin) {
    errors.storeName = `Informe a loja (mínimo ${PURCHASE_LIMITS.storeNameMin} caracteres).`
  }
  if (storeName.length > PURCHASE_LIMITS.storeNameMax) {
    errors.storeName = `A loja deve ter no máximo ${PURCHASE_LIMITS.storeNameMax} caracteres.`
  }
  if (notes && notes.length > PURCHASE_LIMITS.notesMax) {
    errors.notes = `A observação deve ter no máximo ${PURCHASE_LIMITS.notesMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { storeName, notes }
}

function validateChecklistItem(input = {}) {
  const errors = {}

  const bought = parseBought(input.bought)
  if (bought === undefined) {
    errors.bought = 'Escolha comprado, não comprado ou sem marcação.'
  }

  const quantity = itemModel.parseQuantity(input.quantity)
  if (quantity === null) {
    errors.quantity = 'Informe uma quantidade entre 0,001 e 99.999.'
  }

  const rawPrice = String(input.price === undefined || input.price === null ? '' : input.price).trim()
  const price = parsePrice(rawPrice)
  if (rawPrice !== '' && price === null) {
    errors.price = 'Informe um preço válido (até 999.999,99).'
  }

  const note = normalizeNotes(input.note)
  if (note && note.length > PURCHASE_LIMITS.notesMax) {
    errors.note = `A observação deve ter no máximo ${PURCHASE_LIMITS.notesMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { bought, quantity, price, note }
}

function fromRow(row) {
  if (!row) return null

  return {
    id: row.id,
    familyId: row.family_id,
    storeName: row.store_name,
    status: row.status,
    startedBy: row.started_by,
    startedByName: row.started_by_name || null,
    startedAt: row.started_at,
    startedAtText: formatDateTime(row.started_at),
    finishedAt: row.finished_at,
    finishedAtText: formatDateTime(row.finished_at),
    notes: row.notes
  }
}

function fromItemRow(row) {
  if (!row) return null

  const bought = row.bought === null || row.bought === undefined ? null : Boolean(row.bought)

  return {
    id: row.id,
    purchaseId: row.purchase_id,
    itemId: row.item_id,
    name: row.name,
    priority: row.priority,
    priorityLabel: row.priority === 1 ? 'Alta' : row.priority === 3 ? 'Baixa' : 'Média',
    unit: row.unit,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    categoryPosition: row.category_position,
    itemNotes: row.item_notes,
    bought,
    boughtLabel: bought === true ? 'Comprado' : bought === false ? 'Não comprado' : 'Sem marcação',
    quantity: itemModel.canonicalQuantity(row.quantity),
    quantityText: itemModel.formatQuantity(row.quantity),
    price: row.price === null || row.price === undefined ? null : String(row.price),
    priceText: formatPrice(row.price),
    note: row.note,
    updatedBy: row.updated_by,
    updatedByName: row.updated_by_name || null,
    updatedAt: row.updated_at
  }
}

function fromSummaryRow(row) {
  return {
    totalItems: Number(row.total_items),
    boughtCount: Number(row.bought_count),
    notBoughtCount: Number(row.not_bought_count),
    unmarkedCount: Number(row.unmarked_count),
    totalSpent: row.total_spent === null || row.total_spent === undefined ? '0' : String(row.total_spent),
    totalSpentText: formatPrice(row.total_spent) || '0,00'
  }
}

function formatDateTime(value) {
  if (!value) return ''
  return DATE_TIME_FORMATTER.format(new Date(value))
}

function emptyStartValues() {
  return { storeName: '', notes: '' }
}

function valuesFromStartBody(body = {}) {
  return {
    storeName: body.storeName || '',
    notes: body.notes || ''
  }
}

function valuesFromChecklistBody(body = {}) {
  return {
    bought:
      body.bought === undefined || body.bought === null ? '' : String(body.bought),
    quantity: body.quantity || '1',
    price: body.price || '',
    note: body.note || ''
  }
}

module.exports = {
  normalizeStoreName,
  normalizeNotes,
  parsePrice,
  formatPrice,
  parseBought,
  validateStart,
  validateChecklistItem,
  fromRow,
  fromItemRow,
  fromSummaryRow,
  formatDateTime,
  emptyStartValues,
  valuesFromStartBody,
  valuesFromChecklistBody
}
