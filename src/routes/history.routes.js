'use strict'

const express = require('express')

const historyService = require('../services/history.service')
const { requireFamily } = require('../middleware/auth')

const router = express.Router()

router.use('/historico', requireFamily)

router.get('/historico', async (req, res, next) => {
  try {
    const purchases = await historyService.listPurchases(req.user)

    return res.render('history/index', {
      title: 'Histórico de compras',
      purchases
    })
  } catch (err) {
    return next(err)
  }
})

router.get('/historico/:id', async (req, res, next) => {
  try {
    const context = await historyService.getPurchase(req.user, req.params.id)

    return res.render('history/show', {
      title: `Compra em ${context.purchase.storeName}`,
      ...context
    })
  } catch (err) {
    return next(err)
  }
})

module.exports = router
