'use strict'

const { ValidationError } = require('./errors')
const itemModel = require('./item.model')
const purchaseModel = require('./purchase.model')
const storeModel = require('./store.model')
const {
  UNIT_VALUES,
  PRICE_KIND_VALUES,
  PRICE_KIND_LABELS,
  PRICE_OBSERVATION_LIMITS,
  STORE_LIMITS,
  isUuid
} = require('./constants')

function normalizeKind(value) {
  if (value === undefined || value === null || value === '') return 'seen'

  const key = String(value).trim().toLowerCase()
  return PRICE_KIND_VALUES.includes(key) ? key : null
}

function canonicalPackageQuantity(value) {
  if (value === null || value === undefined || value === '') return null
  return itemModel.canonicalQuantity(value)
}

/**
 * Valida uma observação manual de preço (vista ou paga), sem abrir compra.
 * O mercado pode vir de `storeId` (existente) ou de `storeName` (novo);
 * o service resolve o vínculo com a família.
 */
function validateObservation(input = {}) {
  const errors = {}

  const storeName = storeModel.normalizeName(input.storeName)
  if (storeName.length < STORE_LIMITS.nameMin) {
    errors.storeName = `Informe o mercado (mínimo ${STORE_LIMITS.nameMin} caracteres).`
  }
  if (storeName.length > STORE_LIMITS.nameMax) {
    errors.storeName = `O mercado deve ter no máximo ${STORE_LIMITS.nameMax} caracteres.`
  }

  const storeId = String(input.storeId || '').trim()
  if (storeId && !isUuid(storeId)) {
    errors.storeId = 'Mercado inválido.'
  }

  const kind = normalizeKind(input.kind)
  if (kind === null) {
    errors.kind = 'Escolha “visto” ou “pago”.'
  }

  const unitPrice = purchaseModel.parsePrice(input.unitPrice)
  if (unitPrice === null) {
    errors.unitPrice = 'Informe o preço unitário (até 999.999,99).'
  }

  const rawQuantity =
    input.quantity === undefined || input.quantity === null || input.quantity === ''
      ? '1'
      : input.quantity
  const quantity = itemModel.parseQuantity(rawQuantity)
  if (quantity === null) {
    errors.quantity = 'Informe uma quantidade entre 0,001 e 99.999.'
  }

  const unit = String(input.unit || 'un').trim()
  if (!UNIT_VALUES.includes(unit)) {
    errors.unit = 'Escolha uma unidade válida.'
  }

  const rawPackageQuantity = String(
    input.packageQuantity === undefined || input.packageQuantity === null
      ? ''
      : input.packageQuantity
  ).trim()
  const rawPackageUnit = String(input.packageUnit || '').trim()
  let packageQuantity = null
  let packageUnit = null

  if (rawPackageQuantity || rawPackageUnit) {
    if (!rawPackageQuantity || !rawPackageUnit) {
      errors.package = 'Informe quantidade e unidade do conteúdo juntas.'
    } else {
      packageQuantity = itemModel.parseQuantity(rawPackageQuantity)
      if (packageQuantity === null) {
        errors.package = 'Informe um conteúdo de embalagem válido.'
      } else if (!UNIT_VALUES.includes(rawPackageUnit)) {
        errors.package = 'Escolha uma unidade válida para o conteúdo.'
      } else {
        packageUnit = rawPackageUnit
      }
    }
  }

  const note = itemModel.normalizeNotes(input.note)
  if (note && note.length > PRICE_OBSERVATION_LIMITS.noteMax) {
    errors.note = `A observação deve ter no máximo ${PRICE_OBSERVATION_LIMITS.noteMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return {
    storeId: storeId || null,
    storeName,
    kind,
    kindLabel: PRICE_KIND_LABELS[kind],
    unitPrice,
    unitPriceCents: purchaseModel.moneyToCents(unitPrice),
    quantity,
    unit,
    packageQuantity,
    packageUnit,
    note
  }
}

function fromRow(row) {
  if (!row) return null

  const packageQuantity = canonicalPackageQuantity(row.package_quantity)
  const packageUnit = row.package_unit || null
  const hasPackage = packageQuantity !== null && Boolean(packageUnit)

  return {
    id: row.id,
    familyId: row.family_id,
    itemId: row.item_id,
    storeId: row.store_id || null,
    storeName: row.store_name,
    kind: row.kind,
    kindLabel: PRICE_KIND_LABELS[row.kind] || row.kind,
    unitPrice:
      row.unit_price === null || row.unit_price === undefined
        ? null
        : String(row.unit_price),
    unitPriceText: purchaseModel.formatPrice(row.unit_price),
    quantity: itemModel.canonicalQuantity(row.quantity),
    quantityText: itemModel.formatQuantity(row.quantity),
    unit: row.unit,
    packageQuantity,
    packageQuantityText:
      packageQuantity === null ? null : itemModel.formatQuantity(packageQuantity),
    packageUnit,
    packageText: hasPackage
      ? `${itemModel.formatQuantity(packageQuantity)} ${packageUnit}`
      : null,
    observedAt: row.observed_at,
    observedAtText: purchaseModel.formatDateTime(row.observed_at),
    observedBy: row.observed_by,
    note: row.note
  }
}

function emptyValues() {
  return {
    storeId: '',
    storeName: '',
    kind: 'seen',
    unitPrice: '',
    quantity: '1',
    unit: 'un',
    packageQuantity: '',
    packageUnit: '',
    note: ''
  }
}

function valuesFromBody(body = {}) {
  return {
    storeId: body.storeId || '',
    storeName: body.storeName || '',
    kind: body.kind || 'seen',
    unitPrice: body.unitPrice || '',
    quantity: body.quantity || '1',
    unit: body.unit || 'un',
    packageQuantity: body.packageQuantity || '',
    packageUnit: body.packageUnit || '',
    note: body.note || ''
  }
}

module.exports = {
  normalizeKind,
  validateObservation,
  fromRow,
  emptyValues,
  valuesFromBody
}
