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

/** Checkbox "É embalagem": aceita on/1/true/sim; vazio/0/false/off = não. */
function parseIsPackage(value) {
  if (value === undefined || value === null || value === '') return false
  if (typeof value === 'boolean') return value

  const key = String(value).trim().toLowerCase()
  return ['1', 'true', 'on', 'sim', 'yes'].includes(key)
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

  // O produto é o nome exibido e a base de agrupamento das variantes (M13).
  const productName = normalizeName(input.productName) || normalizeName(input.name)
  const name = productName
  const nameError =
    productName.length < ITEM_LIMITS.nameMin
      ? `Informe o produto (mínimo ${ITEM_LIMITS.nameMin} caracteres).`
      : productName.length > ITEM_LIMITS.nameMax
        ? `O produto deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
        : null

  if (nameError) {
    // `name` fica por compatibilidade com o formulário antigo; `productName` é o campo novo.
    errors.name = nameError
    errors.productName = nameError
  }

  const brand = normalizeName(input.brand)
  if (brand.length > ITEM_LIMITS.nameMax) {
    errors.brand = `A marca deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
  }

  const isPackage = parseIsPackage(input.isPackage)
  let packageQuantity = null
  let packageUnit = null

  if (isPackage) {
    packageQuantity = parseQuantity(input.packageQuantity)
    if (packageQuantity === null) {
      errors.packageQuantity = `Informe o conteúdo da embalagem (0,001 a ${ITEM_LIMITS.quantityMax}).`
    }

    const rawPackageUnit = String(input.packageUnit || '').trim()
    if (!UNIT_VALUES.includes(rawPackageUnit)) {
      errors.packageUnit = 'Escolha uma unidade válida para o conteúdo.'
    } else {
      packageUnit = rawPackageUnit
    }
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
    productName,
    brand: brand || null,
    isPackage,
    packageQuantity,
    packageUnit,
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
  const name = normalizeName(input.productName) || normalizeName(input.name)

  if (name.length < ITEM_LIMITS.nameMin) {
    errors.name = `Informe o produto (mínimo ${ITEM_LIMITS.nameMin} caracteres).`
  }
  if (name.length > ITEM_LIMITS.nameMax) {
    errors.name = `O produto deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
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
    productName: name,
    brand: null,
    isPackage: false,
    packageQuantity: null,
    packageUnit: null,
    categoryId: isUuid(categoryId) ? categoryId : null,
    priority: parsePriority(input.priority) || 2,
    quantity: rawQuantity ? parseQuantity(rawQuantity) || '1' : '1',
    unit: UNIT_VALUES.includes(unit) ? unit : 'un',
    notes: notes && notes.length <= ITEM_LIMITS.notesMax ? notes : null
  }
}

function fromRow(row) {
  if (!row) return null

  const isPackage = Boolean(row.is_package)
  const productName = row.product_name || row.name
  const packageQuantity =
    row.package_quantity === null || row.package_quantity === undefined
      ? null
      : canonicalQuantity(row.package_quantity)
  const packageUnit = row.package_unit || null

  return {
    id: row.id,
    familyId: row.family_id,
    name: productName,
    productName,
    brand: row.brand || null,
    isPackage,
    packageQuantity,
    packageQuantityText:
      packageQuantity === null ? null : formatQuantity(packageQuantity),
    packageUnit,
    packageText:
      isPackage && packageQuantity !== null && packageUnit
        ? `${formatQuantity(packageQuantity)} ${packageUnit}`
        : null,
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
  parseIsPackage,
  canonicalQuantity,
  formatQuantity,
  validateItem,
  validateQuickItem,
  fromRow
}
