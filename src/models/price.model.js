'use strict'

const purchaseModel = require('./purchase.model')
const itemModel = require('./item.model')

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

function fromPriceRow(row) {
  if (!row) return null

  const bought = row.bought === true
  const unitCents = toCents(row.unit_price)

  return {
    purchaseId: row.purchase_id,
    storeName: row.store_name,
    finishedAt: row.finished_at,
    finishedAtText: purchaseModel.formatDateTime(row.finished_at),
    bought,
    situationLabel: bought ? 'Pago' : 'Visto',
    price: row.price === null || row.price === undefined ? null : String(row.price),
    priceText: purchaseModel.formatPrice(row.price),
    quantity: itemModel.canonicalQuantity(row.quantity),
    quantityText: itemModel.formatQuantity(row.quantity),
    unitPrice: row.unit_price === null || row.unit_price === undefined ? null : String(row.unit_price),
    unitPriceText: purchaseModel.formatPrice(row.unit_price),
    unitCents
  }
}

function fromStorePriceRow(row) {
  if (!row) return null

  return {
    storeName: row.store_name,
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

module.exports = { toCents, fromPriceRow, fromStorePriceRow }
