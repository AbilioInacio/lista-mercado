'use strict'

const { ValidationError } = require('./errors')
const itemModel = require('./item.model')
const purchaseModel = require('./purchase.model')
const { ITEM_LIMITS } = require('./constants')

/**
 * Grupos e fatores de unidade. A comparação sempre acontece na base:
 * massa → grama (exibida em kg), volume → mililitro (exibido em L) e
 * contagem → unidade (exibida em un).
 */
const UNIT_INFO = Object.freeze({
  kg: { group: 'mass', toBase: 1000, displayFactor: 1000, baseLabel: 'kg' },
  g: { group: 'mass', toBase: 1, displayFactor: 1000, baseLabel: 'kg' },
  L: { group: 'volume', toBase: 1000, displayFactor: 1000, baseLabel: 'L' },
  ml: { group: 'volume', toBase: 1, displayFactor: 1000, baseLabel: 'L' },
  un: { group: 'count', toBase: 1, displayFactor: 1, baseLabel: 'un' },
  pct: { group: 'count', toBase: 1, displayFactor: 1, baseLabel: 'un' }
})

const GROUP_LABELS = Object.freeze({
  mass: 'massa (kg/g)',
  volume: 'volume (L/ml)',
  count: 'contagem (un/pct)'
})

const MAX_OFFERS = 6
const MIN_ROWS = 4

function unitInfo(unit) {
  return UNIT_INFO[unit] || null
}

/**
 * Preço por base (kg, L ou un) em centavos.
 * `baseMilli` é a quantidade em milésimos da base (ex.: 0,5 kg = 500.000 mg).
 */
function pricePerBaseCents(priceCents, baseMilli, displayFactor) {
  if (!baseMilli || baseMilli <= 0) return null
  return Math.round((priceCents * 1000 * displayFactor) / baseMilli)
}

function centsText(cents) {
  return purchaseModel.formatPrice(purchaseModel.centsToDecimal(cents)) || '0,00'
}

function percentText(value) {
  return String(value).replace('.', ',')
}

function emptyRow() {
  return {
    name: '',
    quantity: '',
    unit: 'un',
    price: '',
    yieldQuantity: '',
    yieldUnit: ''
  }
}

function emptyRows(count = MIN_ROWS) {
  return Array.from({ length: Math.min(Math.max(count, MIN_ROWS), MAX_OFFERS) }, emptyRow)
}

function arrayValue(value, index) {
  if (Array.isArray(value)) {
    return value[index] === undefined || value[index] === null ? '' : String(value[index])
  }
  if (index === 0 && value !== undefined && value !== null) return String(value)
  return ''
}

/**
 * Lê as ofertas do formulário. Sem body, devolve as quatro linhas iniciais;
 * com body, preserva até seis linhas (as vazias são ignoradas no cálculo).
 */
function rowsFromBody(body = {}) {
  const keys = ['name', 'quantity', 'unit', 'price', 'yieldQuantity', 'yieldUnit']
  const lengths = keys.map((key) => (Array.isArray(body[key]) ? body[key].length : 0))
  const count = Math.min(Math.max(MIN_ROWS, Math.max(...lengths, 0)), MAX_OFFERS)
  const rows = []

  for (let index = 0; index < count; index += 1) {
    const row = emptyRow()
    for (const key of keys) {
      const value = arrayValue(body[key], index)
      if (value !== '') row[key] = value
    }
    if (!row.unit) row.unit = 'un'
    rows.push(row)
  }

  return rows
}

function isRowEmpty(row = {}) {
  return (
    !String(row.name || '').trim() &&
    !String(row.quantity || '').trim() &&
    !String(row.price || '').trim() &&
    !String(row.yieldQuantity || '').trim()
  )
}

function validateOffer(row, index) {
  const errors = {}
  const name = itemModel.normalizeName(row.name) || `Oferta ${index + 1}`
  if (name.length > ITEM_LIMITS.nameMax) {
    errors.name = `A descrição deve ter no máximo ${ITEM_LIMITS.nameMax} caracteres.`
  }

  const quantity = itemModel.parseQuantity(row.quantity)
  if (quantity === null) {
    errors.quantity = 'Informe uma quantidade entre 0,001 e 99.999.'
  }

  const unit = String(row.unit || '').trim()
  const info = unitInfo(unit)
  if (!info) errors.unit = 'Escolha uma unidade válida.'

  const price = purchaseModel.parsePrice(row.price)
  if (price === null) {
    errors.price = 'Informe o preço da embalagem (até 999.999,99).'
  }

  const yieldRawQuantity = String(row.yieldQuantity || '').trim()
  const yieldRawUnit = String(row.yieldUnit || '').trim()
  let yieldQuantity = null
  let yieldUnit = null

  if (yieldRawQuantity || yieldRawUnit) {
    if (!yieldRawQuantity || !yieldRawUnit) {
      errors.yield = 'Informe a quantidade e a unidade do rendimento juntas.'
    } else {
      yieldQuantity = itemModel.parseQuantity(yieldRawQuantity)
      const yieldInfo = unitInfo(yieldRawUnit)

      if (yieldQuantity === null) {
        errors.yield = 'Informe uma quantidade de rendimento válida.'
      } else if (!yieldInfo) {
        errors.yield = 'Escolha uma unidade de rendimento válida.'
      } else if (info && yieldInfo.group !== info.group) {
        errors.yield = `O rendimento deve usar ${GROUP_LABELS[info.group]}.`
      } else {
        yieldUnit = yieldRawUnit
      }
    }
  }

  if (Object.keys(errors).length > 0) return { errors }

  return {
    offer: {
      index,
      name,
      quantity,
      unit,
      group: info.group,
      price,
      priceCents: purchaseModel.moneyToCents(price),
      yieldQuantity,
      yieldUnit
    }
  }
}

function computedOffer(offer) {
  const info = unitInfo(offer.unit)
  const quantityMilli = purchaseModel.quantityToMilli(offer.quantity)
  const baseMilli = quantityMilli * info.toBase
  const normalizedCents = pricePerBaseCents(
    offer.priceCents,
    baseMilli,
    info.displayFactor
  )

  const usesYield = Boolean(offer.yieldUnit)
  const useQuantityMilli = usesYield
    ? purchaseModel.quantityToMilli(offer.yieldQuantity)
    : quantityMilli
  const useBaseMilli =
    useQuantityMilli * (usesYield ? unitInfo(offer.yieldUnit).toBase : info.toBase)
  const useCostCents = pricePerBaseCents(
    offer.priceCents,
    useBaseMilli,
    info.displayFactor
  )

  return {
    index: offer.index,
    name: offer.name,
    quantity: offer.quantity,
    quantityText: `${itemModel.formatQuantity(offer.quantity)} ${offer.unit}`,
    unit: offer.unit,
    price: offer.price,
    priceText: purchaseModel.formatPrice(offer.price),
    normalizedCents,
    normalizedText: `R$ ${centsText(normalizedCents)}/${info.baseLabel}`,
    useCostCents,
    useCostText: `R$ ${centsText(useCostCents)}/${info.baseLabel}`,
    usesYield,
    yieldQuantity: offer.yieldQuantity,
    yieldUnit: offer.yieldUnit,
    yieldText: usesYield
      ? `${itemModel.formatQuantity(offer.yieldQuantity)} ${offer.yieldUnit}`
      : null
  }
}

/**
 * Compara de 2 a 6 ofertas. A melhor é a de menor custo de uso; quando não
 * há rendimento, o custo de uso é o próprio preço normalizado da embalagem.
 */
function buildComparison(inputRows) {
  const rows = Array.isArray(inputRows) ? inputRows.slice(0, MAX_OFFERS) : []
  const filled = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => !isRowEmpty(row))

  if (filled.length < 2) {
    throw new ValidationError({
      form: 'Informe pelo menos duas ofertas para comparar.'
    })
  }

  const offerErrors = {}
  const offers = []

  for (const { row, index } of filled) {
    const result = validateOffer(row, index)
    if (result.errors) offerErrors[index] = result.errors
    else offers.push(result.offer)
  }

  if (Object.keys(offerErrors).length > 0) {
    const error = new ValidationError({ form: 'Revise as ofertas destacadas.' })
    error.offerErrors = offerErrors
    throw error
  }

  const groups = new Set(offers.map((offer) => offer.group))
  if (groups.size > 1) {
    throw new ValidationError({
      form: 'Compare ofertas de mesma base: massa (kg/g), volume (L/ml) ou contagem (un/pct) não podem ser misturadas.'
    })
  }

  const group = offers[0].group
  const baseLabel = offers[0] ? unitInfo(offers[0].unit).baseLabel : 'un'
  const calculated = offers.map(computedOffer)
  calculated.sort(
    (a, b) => a.useCostCents - b.useCostCents || a.index - b.index
  )

  const bestCents = calculated[0].useCostCents
  calculated.forEach((offer, position) => {
    const difference =
      bestCents > 0
        ? Math.round(((offer.useCostCents - bestCents) / bestCents) * 1000) / 10
        : 0

    offer.rank = position + 1
    offer.isBest = position === 0
    offer.differencePercent = difference
    offer.differenceText = difference === 0 ? 'Melhor preço' : `+${percentText(difference)}%`
  })

  return {
    offers: calculated,
    best: calculated[0],
    baseLabel,
    group,
    offerCount: calculated.length,
    hasYield: calculated.some((offer) => offer.usesYield),
    mixedYield:
      calculated.some((offer) => offer.usesYield) &&
      calculated.some((offer) => !offer.usesYield)
  }
}

module.exports = {
  UNIT_INFO,
  GROUP_LABELS,
  MAX_OFFERS,
  MIN_ROWS,
  unitInfo,
  pricePerBaseCents,
  emptyRow,
  emptyRows,
  rowsFromBody,
  isRowEmpty,
  validateOffer,
  buildComparison
}
