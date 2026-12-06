'use strict'

const db = require('../db/pool')
const itemsRepo = require('../repositories/items.repo')
const reportsRepo = require('../repositories/reports.repo')
const storesRepo = require('../repositories/stores.repo')
const observationsRepo = require('../repositories/price-observations.repo')
const priceModel = require('../models/price.model')
const observationModel = require('../models/price-observation.model')
const { NotFoundError, ValidationError } = require('../models/errors')
const { isUuid } = require('../models/constants')

const VARIANT_PERIODS = Object.freeze([7, 30, 90])

const SPARK_WIDTH = 100
const SPARK_HEIGHT = 40
const SPARK_PAD_X = 4
const SPARK_PAD_Y = 6

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

/** Normaliza os filtros da comparação do produto; valores inválidos são ignorados. */
function normalizeVariantFilters(query = {}) {
  const text = (value, max = 80) =>
    String(value === undefined || value === null ? '' : value)
      .trim()
      .slice(0, max)

  const brand = text(query.marca) || null
  const store = text(query.mercado) || null
  const typeRaw = text(query.tipo, 10).toLowerCase()
  const type = typeRaw === 'paid' || typeRaw === 'seen' ? typeRaw : null
  const periodRaw = Number(text(query.periodo, 5))
  const period = VARIANT_PERIODS.includes(periodRaw) ? periodRaw : null
  const orderRaw = text(query.ordem, 20).toLowerCase()
  const order = priceModel.VARIANT_ORDERS.includes(orderRaw) ? orderRaw : 'preco'

  return {
    brand,
    store,
    type,
    period,
    order,
    active: Boolean(brand || store || type || period)
  }
}

function round1(value) {
  return Math.round(value * 10) / 10
}

/**
 * Monta os pontos do sparkline em coordenadas SVG.
 * Os preços chegam do mais recente para o mais antigo; o gráfico é
 * desenhado do mais antigo para o mais recente. Sem JavaScript.
 */
function buildSparkline(prices) {
  const points = prices
    .filter((price) => price.unitCents !== null)
    .slice()
    .reverse()

  if (points.length === 0) return null

  const values = points.map((price) => price.unitCents)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const usableWidth = SPARK_WIDTH - SPARK_PAD_X * 2
  const usableHeight = SPARK_HEIGHT - SPARK_PAD_Y * 2

  const plotted = points.map((price, index) => {
    const x =
      points.length === 1
        ? SPARK_WIDTH / 2
        : SPARK_PAD_X + (usableWidth * index) / (points.length - 1)
    const y =
      min === max
        ? SPARK_HEIGHT / 2
        : SPARK_PAD_Y + usableHeight - ((price.unitCents - min) * usableHeight) / (max - min)

    return {
      x: round1(x),
      y: round1(y),
      bought: price.bought,
      unitPriceText: price.unitPriceText,
      finishedAtText: price.finishedAtText,
      storeName: price.storeName
    }
  })

  const minPrice = points.reduce((acc, price) =>
    price.unitCents < acc.unitCents ? price : acc
  )
  const maxPrice = points.reduce((acc, price) =>
    price.unitCents > acc.unitCents ? price : acc
  )

  return {
    width: SPARK_WIDTH,
    height: SPARK_HEIGHT,
    points: plotted,
    polyline: plotted.map((point) => `${point.x},${point.y}`).join(' '),
    caption: `${points.length} preço(s) unitário(s), do mais antigo ao mais recente.`,
    label:
      `Preço unitário em ${points.length} registro(s), ` +
      `de R$ ${minPrice.unitPriceText} a R$ ${maxPrice.unitPriceText}.`
  }
}

function buildSummary(paidPrices, seenPrices, storePrices = []) {
  const paidWithUnit = paidPrices.filter((price) => price.unitCents !== null)
  const lastPaid = paidWithUnit[0] || null
  const lastSeen = seenPrices.find((price) => price.unitCents !== null) || null
  const lowestPaid = paidWithUnit.reduce(
    (acc, price) => (price.unitCents < acc.unitCents ? price : acc),
    paidWithUnit[0] || null
  )
  const bestStore = storePrices[0] || null

  return {
    paidCount: paidPrices.length,
    seenCount: seenPrices.length,
    lastPaidText: lastPaid ? lastPaid.unitPriceText : null,
    lastSeenText: lastSeen ? lastSeen.unitPriceText : null,
    lowestPaidText: lowestPaid ? lowestPaid.unitPriceText : null,
    bestStoreName: bestStore ? bestStore.storeName : null,
    bestStoreUnitText: bestStore ? bestStore.unitPriceText : null,
    bestStoreAtText: bestStore ? bestStore.finishedAtText : null,
    storeCount: storePrices.length
  }
}

/**
 * Histórico de preço de um item da família.
 * `bought = true` é preço pago; `bought = false` é preço visto.
 * Item inexistente ou de outra família → 404.
 */
async function getItemPrices(user, id, filters = null) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Item não encontrado.')

  const item = await itemsRepo.findById(id, familyId)
  if (!item) throw new NotFoundError('Item não encontrado.')

  const [prices, storePrices, stores] = await Promise.all([
    reportsRepo.listPricesByItem(id, familyId),
    reportsRepo.listBestPricesByStore(id, familyId),
    storesRepo.listByFamily(familyId)
  ])
  const paidPrices = prices.filter((price) => price.bought)
  const seenPrices = prices.filter((price) => !price.bought)

  const result = {
    item,
    prices,
    paidPrices,
    seenPrices,
    storePrices,
    stores,
    summary: buildSummary(paidPrices, seenPrices, storePrices),
    sparkline: buildSparkline(prices)
  }

  if (filters !== null) {
    const variantFilters = normalizeVariantFilters(filters)
    const [variantRows, brands] = await Promise.all([
      reportsRepo.listProductVariants(familyId, item.productName, variantFilters),
      reportsRepo.listProductBrands(familyId, item.productName)
    ])
    const variants = variantRows.map((row) => priceModel.fromVariantRow(row))
    const sections = priceModel.groupVariantsByBase(variants, variantFilters.order)

    result.variantFilters = variantFilters
    result.variantSections = sections
    result.variantCount = variants.length
    result.variantBrands = brands
    result.variantStores = stores
    result.hasMultipleBases =
      sections.filter((section) => section.key !== 'other').length > 1
  }

  return result
}

/**
 * Registra um preço manual (visto/pago). Resolve o mercado existente por
 * `storeId` ou cria/reaproveita pelo nome; o item é sempre escopado pela
 * família. Pode participar de uma transação externa via `client`.
 */
async function registerObservation(user, itemId, input = {}, client = null) {
  const familyId = familyIdOf(user)
  if (!isUuid(itemId)) throw new NotFoundError('Item não encontrado.')

  const item = await itemsRepo.findById(itemId, familyId, client || db)
  if (!item) throw new NotFoundError('Item não encontrado.')

  let store = null
  if (input.storeId) {
    store = await storesRepo.findById(input.storeId, familyId, client || db)
    if (!store) {
      throw new ValidationError({ storeId: 'Escolha um mercado da sua família.' })
    }
  }

  const data = observationModel.validateObservation({
    ...input,
    storeName: store ? store.name : input.storeName,
    unit: input.unit || item.unit,
    quantity: input.quantity || item.quantity,
    packageQuantity: input.packageQuantity || item.packageQuantity,
    packageUnit: input.packageUnit || item.packageUnit
  })

  const run = async (tx) => {
    const finalStore =
      store || (await storesRepo.findOrCreate(familyId, data.storeName, tx))

    const observation = await observationsRepo.create(
      {
        familyId,
        itemId: item.id,
        storeId: finalStore.id,
        storeName: finalStore.name,
        kind: data.kind,
        unitPrice: data.unitPrice,
        quantity: data.quantity,
        unit: data.unit,
        packageQuantity: data.packageQuantity,
        packageUnit: data.packageUnit,
        note: data.note,
        observedBy: user.id
      },
      tx
    )

    return { observation, store: finalStore, item }
  }

  return client ? run(client) : db.withTransaction(run)
}

module.exports = { getItemPrices, registerObservation, buildSparkline }
