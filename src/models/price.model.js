'use strict'

const purchaseModel = require('./purchase.model')
const itemModel = require('./item.model')
const { UNIT_GROUPS } = require('./constants')

/**
 * Converte dinheiro em string decimal ("12.34") para centavos inteiros.
 * Usado só para comparar/posicionar valores, nunca para gravar.
 */
function toCents(value) {
  if (value === null || value === undefined || value === '') return null

  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(String(value).trim())
  if (!match) return null

  const sign = match[1] === '-' ? -1 : 1
  const reais = Number(match[2])
  const cents = Number((match[3] || '').padEnd(2, '0'))

  return sign * (reais * 100 + cents)
}

function formatCents(cents) {
  const sign = cents < 0 ? '-' : ''
  const absolute = Math.abs(cents)
  return `${sign}${Math.floor(absolute / 100)},${String(absolute % 100).padStart(2, '0')}`
}

/**
 * Preço normalizado por kg/L/m/un. Quando a linha é uma embalagem, o conteúdo
 * (ex.: 2 × 800 g) é multiplicado pela quantidade antes da divisão.
 */
function normalizedPrice(row = {}) {
  const priceCents = toCents(row.price)
  const quantityMilli = purchaseModel.quantityToMilli(row.quantity)
  if (priceCents === null || quantityMilli === null) return null

  let contentMilli = quantityMilli
  let contentUnit = row.unit || null

  if (row.package_quantity !== null && row.package_quantity !== undefined && row.package_unit) {
    const packageMilli = purchaseModel.quantityToMilli(row.package_quantity)
    if (packageMilli === null) return null

    contentMilli = Math.round((quantityMilli * packageMilli) / 1000)
    contentUnit = row.package_unit
  }

  const info = UNIT_GROUPS[contentUnit]
  if (!info) return null

  const baseMilli = contentMilli * info.factor
  if (baseMilli <= 0) return null

  const normalizedMilliCents = Math.round(
    (priceCents * 1000 * 1000 * info.displayFactor) / baseMilli
  )
  const perHundred = normalizedMilliCents > 0 && normalizedMilliCents < 10000
  const cents = perHundred
    ? Math.round(normalizedMilliCents / 10)
    : Math.round(normalizedMilliCents / 1000)
  const suffix = perHundred ? `100 ${info.baseLabel}` : info.baseLabel

  return {
    group: info.group,
    baseLabel: info.baseLabel,
    milliCents: normalizedMilliCents,
    text: `R$ ${formatCents(cents)}/${suffix}`
  }
}

function fromPriceRow(row) {
  if (!row) return null

  const bought = row.bought === true
  const unitCents = toCents(row.unit_price)
  const source = row.source === 'observation' ? 'observation' : 'purchase'
  const packageQuantity =
    row.package_quantity === null || row.package_quantity === undefined
      ? null
      : itemModel.canonicalQuantity(row.package_quantity)
  const packageUnit = row.package_unit || null
  const hasPackage = packageQuantity !== null && Boolean(packageUnit)
  const normalized = normalizedPrice(row)

  return {
    source,
    sourceLabel: source === 'observation' ? 'Registro' : 'Compra',
    purchaseId: row.purchase_id || null,
    observationId: row.observation_id || null,
    storeId: row.store_id || null,
    storeName: row.store_name,
    finishedAt: row.finished_at,
    finishedAtText: purchaseModel.formatDateTime(row.finished_at),
    bought,
    situationLabel: bought ? 'Pago' : 'Visto',
    price: row.price === null || row.price === undefined ? null : String(row.price),
    priceText: purchaseModel.formatPrice(row.price),
    quantity: itemModel.canonicalQuantity(row.quantity),
    quantityText: itemModel.formatQuantity(row.quantity),
    unit: row.unit || null,
    unitPrice: row.unit_price === null || row.unit_price === undefined ? null : String(row.unit_price),
    unitPriceText: purchaseModel.formatPrice(row.unit_price),
    unitCents,
    packageQuantity,
    packageQuantityText:
      packageQuantity === null ? null : itemModel.formatQuantity(packageQuantity),
    packageUnit,
    packageText: hasPackage
      ? `${itemModel.formatQuantity(packageQuantity)} ${packageUnit}`
      : null,
    normalizedText: normalized ? normalized.text : null,
    normalizedBaseLabel: normalized ? normalized.baseLabel : null,
    normalizedGroup: normalized ? normalized.group : null,
    normalizedMilliCents: normalized ? normalized.milliCents : null,
    recordedBy: row.recorded_by || null
  }
}

function fromStorePriceRow(row) {
  if (!row) return null

  return {
    storeId: row.store_id || null,
    storeName: row.store_name,
    unit: row.unit || null,
    source: row.source === 'observation' ? 'observation' : 'purchase',
    unitPrice:
      row.unit_price === null || row.unit_price === undefined
        ? null
        : String(row.unit_price),
    unitPriceText: purchaseModel.formatPrice(row.unit_price),
    unitCents: toCents(row.unit_price),
    finishedAt: row.finished_at,
    finishedAtText: purchaseModel.formatDateTime(row.finished_at)
  }
}

module.exports = { toCents, normalizedPrice, fromPriceRow, fromStorePriceRow }
