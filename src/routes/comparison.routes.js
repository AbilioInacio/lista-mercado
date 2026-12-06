'use strict'

const express = require('express')

const priceService = require('../services/price.service')
const { requireFamily } = require('../middleware/auth')
const { UNITS, UNIT_VALUES } = require('../models/constants')

const router = express.Router()

function queryValue(value, max = 9) {
  return String(value === undefined || value === null ? '' : value)
    .trim()
    .slice(0, max)
}

function emptyOffer() {
  return { price: '', measure: '', unit: 'un', count: '1' }
}

/**
 * Calculadora A × B: a página é só de leitura. O cálculo acontece no
 * `calculator.js` do navegador; aqui apenas montamos os valores iniciais
 * (por `?item=` e pelos parâmetros vindos do carrinho) e o histórico do item.
 */
router.get('/comparar', requireFamily, async (req, res, next) => {
  try {
    const itemId =
      req.query.item === undefined || req.query.item === null ? '' : String(req.query.item)
    const offerA = emptyOffer()
    const offerB = emptyOffer()
    let item = null
    let summary = null
    let storePrices = []

    if (itemId !== '') {
      // O priceService valida UUID, família e existência (404).
      const context = await priceService.getItemPrices(req.user, itemId)
      item = context.item
      summary = context.summary
      storePrices = context.storePrices

      const last = context.prices[0] || null
      offerA.unit = UNIT_VALUES.includes(item.unit) ? item.unit : 'un'

      if (last) {
        offerA.price = last.priceText || ''

        if (last.packageQuantityText && last.packageUnit) {
          offerA.measure = last.packageQuantityText
          offerA.unit = last.packageUnit
          offerA.count = last.quantityText || '1'
        } else {
          offerA.measure = last.quantityText || ''
          offerA.count = '1'
        }
      }
    }

    const price = queryValue(req.query.price)
    const measure = queryValue(req.query.quantity)
    const unit = queryValue(req.query.unit, 4)
    const count = queryValue(req.query.count, 5)

    if (price) offerA.price = price
    if (measure) offerA.measure = measure
    if (UNIT_VALUES.includes(unit)) offerA.unit = unit
    if (count) offerA.count = count

    return res.render('comparison/index', {
      title: 'Comparar preços',
      item,
      summary,
      storePrices,
      units: UNITS,
      offerA,
      offerB
    })
  } catch (err) {
    return next(err)
  }
})

module.exports = router
