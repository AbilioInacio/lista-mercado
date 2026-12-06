'use strict'

const itemsRepo = require('../repositories/items.repo')
const reportsRepo = require('../repositories/reports.repo')
const { NotFoundError } = require('../models/errors')
const { isUuid } = require('../models/constants')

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
async function getItemPrices(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Item não encontrado.')

  const item = await itemsRepo.findById(id, familyId)
  if (!item) throw new NotFoundError('Item não encontrado.')

  const [prices, storePrices] = await Promise.all([
    reportsRepo.listPricesByItem(id, familyId),
    reportsRepo.listBestPricesByStore(id, familyId)
  ])
  const paidPrices = prices.filter((price) => price.bought)
  const seenPrices = prices.filter((price) => !price.bought)

  return {
    item,
    prices,
    paidPrices,
    seenPrices,
    storePrices,
    summary: buildSummary(paidPrices, seenPrices, storePrices),
    sparkline: buildSparkline(prices)
  }
}

module.exports = { getItemPrices, buildSparkline }
