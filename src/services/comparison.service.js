'use strict'

const comparisonModel = require('../models/comparison.model')
const priceService = require('./price.service')
const { NotFoundError } = require('../models/errors')
const { UNITS } = require('../models/constants')

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

function queryValue(value, max = 80) {
  return String(value === undefined || value === null ? '' : value)
    .trim()
    .slice(0, max)
}

/**
 * Contexto do formulário. Com `?item=<id>`, pré-preenche a primeira oferta
 * com o último preço da família; os parâmetros `name`, `quantity`, `unit` e
 * `price` (usados pelo link do carrinho) têm prioridade.
 */
async function getComparisonContext(user, query = {}) {
  const itemId = query.item === undefined || query.item === null ? '' : String(query.item)
  let item = null
  let summary = null
  let storePrices = []
  // Renderiza as seis linhas no DOM; as duas extras ficam ocultas e o JS as revela.
  let rows = comparisonModel.emptyRows(comparisonModel.MAX_OFFERS)

  if (itemId !== '') {
    // O priceService valida UUID, família e existência (404).
    const priceContext = await priceService.getItemPrices(user, itemId)
    item = priceContext.item
    summary = priceContext.summary
    storePrices = priceContext.storePrices

    const last = priceContext.prices[0] || null
    const row = comparisonModel.emptyRow()
    row.name = item.name
    row.unit = item.unit
    if (last) {
      row.quantity = last.quantityText
      row.price = last.priceText
      if (last.storeName) row.name = `${item.name} (${last.storeName})`
    }

    const name = queryValue(query.name)
    const quantity = queryValue(query.quantity, 9)
    const unit = queryValue(query.unit, 4)
    const price = queryValue(query.price, 9)

    if (name) row.name = name
    if (quantity) row.quantity = quantity
    if (unit) row.unit = unit
    if (price) row.price = price

    rows[0] = row

    // Vindo do carrinho (com preço atual), já sugere o último e o menor pago
    // como ofertas para a comparação com o histórico.
    if (price && priceContext.paidPrices.length > 0) {
      const lastPaid = priceContext.paidPrices[0]
      const lowestPaid = priceContext.paidPrices.reduce(
        (acc, itemPrice) =>
          itemPrice.unitCents !== null &&
          (acc.unitCents === null || itemPrice.unitCents < acc.unitCents)
            ? itemPrice
            : acc,
        lastPaid
      )
      const suggestions = [{ label: 'Último pago', priceRow: lastPaid }]
      if (lowestPaid.unitCents !== lastPaid.unitCents) {
        suggestions.push({ label: 'Menor pago', priceRow: lowestPaid })
      }

      suggestions.slice(0, 2).forEach((suggestion, index) => {
        const offer = comparisonModel.emptyRow()
        offer.name = `${item.name} (${suggestion.label}${suggestion.priceRow.storeName ? ` · ${suggestion.priceRow.storeName}` : ''})`
        offer.quantity = suggestion.priceRow.quantityText
        offer.unit = item.unit
        offer.price = suggestion.priceRow.priceText
        rows[index + 1] = offer
      })
    }
  }

  return {
    item,
    summary,
    storePrices,
    rows,
    units: UNITS
  }
}

/** Monta as ofertas do formulário e calcula o resultado (sem persistir). */
function compare(input = {}) {
  const rows = comparisonModel.rowsFromBody(input)

  try {
    return { rows, result: comparisonModel.buildComparison(rows) }
  } catch (err) {
    err.rows = rows
    throw err
  }
}

module.exports = {
  familyIdOf,
  getComparisonContext,
  compare
}
