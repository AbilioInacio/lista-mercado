'use strict'

const { ValidationError } = require('./errors')
const {
  PRIORITY_BY_KEY,
  PRIORITY_LABELS,
  UNIT_LABELS,
  UNIT_VALUES,
  ITEM_LIMITS,
  isUuid
} = require('./constants')

function normalizeName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizeNotes(value) {
  const notes = String(value || '').trim()
  return notes.length > 0 ? notes : null
}

/**
 * Quantidade é tratada como string decimal (numeric no banco), nunca float.
 * Aceita vírgula ou ponto e devolve a forma canônica sem zeros à direita.
 */
function parseQuantity(value) {
  const raw = String(value === undefined || value === null ? '' : value)
    .trim()
    .replace(',', '.')

  if (!/^\d{1,5}(\.\d{1,3})?$/.test(raw)) return null

  const number = Number(raw)
  if (!Number.isFinite(number) || number <= 0 || number > ITEM_LIMITS.quantityMax) {
    return null
  }

  return String(number)
}

function parsePriority(value) {
  if (value === undefined || value === null || value === '') return 2

  const key = String(value).trim().toLowerCase()
  const priority = PRIORITY_BY_KEY[key]

  return priority === undefined ? null : priority
}

function canonicalQuantity(value) {
  const text = String(value === undefined || value === null ? '' : value).replace(',', '.')

  if (!text.includes('.')) return text

  return text.replace(/0+$/, '').replace(/\.$/, '')
}

function formatQuantity(value) {
  return canonicalQuantity(value).replace('.', ',')
}

/**
 * Valida e normaliza a entrada de criação/edição de item.
 * A existência da categoria (e o escopo da família) é verificada no service.
 */
function validateItem(input = {}) {
  const errors = {}

  const name = normalizeName(input.name)
  if (name.length < ITEM_LIMITS.nameMin) {
    errors.name = `Informe o nome do item (mínimo ${ITEM_LIMITS.nameMin} caracteres).`
  }
  if (name.length > ITEM_LIMITS.nameMax) {
    errors.name = `O nome do item deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
  }

  const categoryId = String(input.categoryId || '').trim()
  if (categoryId && !isUuid(categoryId)) {
    errors.categoryId = 'Categoria inválida.'
  }

  const priority = parsePriority(input.priority)
  if (priority === null) errors.priority = 'Escolha uma prioridade válida.'

  const quantity = parseQuantity(input.quantity)
  if (quantity === null) {
    errors.quantity = `Informe uma quantidade entre 0,001 e ${ITEM_LIMITS.quantityMax}.`
  }

  const unit = String(input.unit || 'un').trim()
  if (!UNIT_VALUES.includes(unit)) errors.unit = 'Escolha uma unidade válida.'

  const notes = normalizeNotes(input.notes)
  if (notes && notes.length > ITEM_LIMITS.notesMax) {
    errors.notes = `A observação deve ter no máximo ${ITEM_LIMITS.notesMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return {
    name,
    categoryId: categoryId || null,
    priority,
    quantity,
    unit,
    notes
  }
}

/**
 * Atalho “só adicionar”: exige apenas o nome e completa o resto com defaults.
 * Campos opcionais preenchidos (quantidade, unidade, categoria) são aproveitados
 * quando válidos; nada aqui apaga um valor já informado.
 */
function validateQuickItem(input = {}) {
  const errors = {}
  const name = normalizeName(input.name)

  if (name.length < ITEM_LIMITS.nameMin) {
    errors.name = `Informe o nome do item (mínimo ${ITEM_LIMITS.nameMin} caracteres).`
  }
  if (name.length > ITEM_LIMITS.nameMax) {
    errors.name = `O nome do item deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  const categoryId = String(input.categoryId || '').trim()
  const unit = String(input.unit || 'un').trim()
  const rawQuantity = String(
    input.quantity === undefined || input.quantity === null ? '' : input.quantity
  ).trim()
  const notes = normalizeNotes(input.notes)

  return {
    name,
    categoryId: isUuid(categoryId) ? categoryId : null,
    priority: parsePriority(input.priority) || 2,
    quantity: rawQuantity ? parseQuantity(rawQuantity) || '1' : '1',
    unit: UNIT_VALUES.includes(unit) ? unit : 'un',
    notes: notes && notes.length <= ITEM_LIMITS.notesMax ? notes : null
  }
}

function fromRow(row) {
  if (!row) return null

  return {
    id: row.id,
    familyId: row.family_id,
    name: row.name,
    categoryId: row.category_id,
    priority: row.priority,
    priorityLabel: PRIORITY_LABELS[row.priority] || String(row.priority),
    quantity: canonicalQuantity(row.quantity),
    quantityText: formatQuantity(row.quantity),
    unit: row.unit,
    unitLabel: UNIT_LABELS[row.unit] || row.unit,
    status: row.status,
    notes: row.notes,
    createdBy: row.created_by,
    authorName: row.author_name || null,
    categoryName: row.category_name || null,
    categoryPosition: row.category_position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    boughtAt: row.bought_at
  }
}

module.exports = {
  normalizeName,
  normalizeNotes,
  parseQuantity,
  parsePriority,
  canonicalQuantity,
  formatQuantity,
  validateItem,
  validateQuickItem,
  fromRow
}
