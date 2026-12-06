'use strict'

const purchaseModel = require('./purchase.model')
const itemModel = require('./item.model')
const { UNIT_GROUPS, UNIT_GROUP_LABELS } = require('./constants')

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

/** Linha de `listProductVariants`: histórico do item + marca/embalagem do item. */
function fromVariantRow(row) {
  if (!row) return null

  const base = fromPriceRow(row)

  return {
    ...base,
    itemId: row.item_id,
    productName: row.product_name || null,
    brand: row.brand || null,
    isPackage: base.packageQuantity !== null && Boolean(base.packageUnit),
    note: row.note || null,
    isBest: false
  }
}

const VARIANT_ORDERS = Object.freeze(['preco', 'recente', 'marca', 'mercado'])
const SECTION_ORDER = Object.freeze(['mass', 'volume', 'length', 'count', 'other'])

function compareText(left, right) {
  const a = String(left || '').toLocaleLowerCase('pt-BR')
  const b = String(right || '').toLocaleLowerCase('pt-BR')

  if (!a && b) return 1
  if (a && !b) return -1
  return a.localeCompare(b, 'pt-BR')
}

function compareDateDesc(a, b) {
  return new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime()
}

function compareNormalized(a, b) {
  const left = a.normalizedMilliCents
  const right = b.normalizedMilliCents

  if (left === null && right === null) return 0
  if (left === null) return 1
  if (right === null) return -1
  return left - right
}

function sortVariants(variants, order = 'preco') {
  const sorted = Array.isArray(variants) ? variants.slice() : []
  const chosen = VARIANT_ORDERS.includes(order) ? order : 'preco'

  if (chosen === 'recente') {
    sorted.sort((a, b) => compareDateDesc(a, b) || compareNormalized(a, b))
  } else if (chosen === 'marca') {
    sorted.sort(
      (a, b) =>
        compareText(a.brand, b.brand) ||
        compareNormalized(a, b) ||
        compareDateDesc(a, b)
    )
  } else if (chosen === 'mercado') {
    sorted.sort(
      (a, b) =>
        compareText(a.storeName, b.storeName) ||
        compareNormalized(a, b) ||
        compareDateDesc(a, b)
    )
  } else {
    sorted.sort((a, b) => compareNormalized(a, b) || compareDateDesc(a, b))
  }

  return sorted
}

function buildSection(key, group, order) {
  const sorted = sortVariants(group, order)
  let best = null

  for (const variant of sorted) {
    if (variant.normalizedMilliCents === null) continue

    if (
      !best ||
      variant.normalizedMilliCents < best.normalizedMilliCents ||
      (variant.normalizedMilliCents === best.normalizedMilliCents &&
        compareDateDesc(variant, best) < 0)
    ) {
      best = variant
    }
  }

  sorted.forEach((variant) => {
    variant.isBest = best ? variant === best : false
  })

  return {
    key,
    label: UNIT_GROUP_LABELS[key] || 'outros',
    best,
    variants: sorted
  }
}

/** Agrupa por base (massa/volume/comprimento/contagem) e marca a melhor de cada. */
function groupVariantsByBase(variants, order = 'preco') {
  const map = new Map()

  for (const variant of Array.isArray(variants) ? variants : []) {
    const key = variant.normalizedGroup || 'other'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(variant)
  }

  const sections = []
  for (const key of SECTION_ORDER) {
    const group = map.get(key)
    if (group && group.length > 0) sections.push(buildSection(key, group, order))
  }

  return sections
}

module.exports = {
  toCents,
  normalizedPrice,
  fromPriceRow,
  fromStorePriceRow,
  fromVariantRow,
  sortVariants,
  groupVariantsByBase,
  VARIANT_ORDERS
}
