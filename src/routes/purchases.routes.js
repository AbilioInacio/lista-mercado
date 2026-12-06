'use strict'

const express = require('express')

const purchaseService = require('../services/purchase.service')
const purchaseModel = require('../models/purchase.model')
const { requireFamily } = require('../middleware/auth')
const { ValidationError, ConflictError } = require('../models/errors')

const router = express.Router()

async function renderStart(req, res, { status = 200, errors = {}, values } = {}) {
  const context = await purchaseService.getStartContext(req.user)

  return res.status(status).render('purchases/start', {
    title: 'Ir ao mercado',
    ...context,
    errors,
    values: values || purchaseModel.emptyStartValues()
  })
}

async function renderShow(req, res, { status = 200, checklistError = null } = {}) {
  const context = await purchaseService.getPurchase(req.user, req.params.id)

  return res.status(status).render('purchases/show', {
    title: `Compra em ${context.purchase.storeName}`,
    ...context,
    checklistError
  })
}

router.use('/compras', requireFamily)

router.get('/compras/nova', async (req, res, next) => {
  try {
    const context = await purchaseService.getStartContext(req.user)

    if (context.openPurchase) {
      req.flash(
        'warning',
        'Você já tem uma compra aberta. Finalize ou cancele antes de iniciar outra.'
      )
      return res.redirect(`/compras/${context.openPurchase.id}`)
    }

    return res.render('purchases/start', {
      title: 'Ir ao mercado',
      ...context,
      errors: {},
      values: purchaseModel.emptyStartValues()
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/compras', async (req, res, next) => {
  const values = purchaseModel.valuesFromStartBody(req.body)

  try {
    const purchase = await purchaseService.startPurchase(req.user, req.body)
    req.flash('success', `Compra iniciada em "${purchase.storeName}".`)
    return res.redirect(`/compras/${purchase.id}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderStart(req, res, {
          status: err.status,
          errors: err.fieldErrors || { form: err.message },
          values
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      const context = await purchaseService.getStartContext(req.user).catch(() => null)

      if (context && context.openPurchase) {
        req.flash('warning', err.message)
        return res.redirect(`/compras/${context.openPurchase.id}`)
      }

      try {
        return await renderStart(req, res, {
          status: err.status,
          errors: { form: err.message },
          values
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    return next(err)
  }
})

router.get('/compras/:id', async (req, res, next) => {
  try {
    const context = await purchaseService.getPurchase(req.user, req.params.id)

    return res.render('purchases/show', {
      title: `Compra em ${context.purchase.storeName}`,
      ...context,
      checklistError: null
    })
  } catch (err) {
    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/')
    }
    return next(err)
  }
})

router.post('/compras/:id/itens/:itemId', async (req, res, next) => {
  try {
    await purchaseService.saveItemState(
      req.user,
      req.params.id,
      req.params.itemId,
      req.body
    )
    return res.redirect(`/compras/${req.params.id}#item-${req.params.itemId}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderShow(req, res, {
          status: err.status,
          checklistError: {
            itemId: req.params.itemId,
            errors: err.fieldErrors || { form: err.message },
            values: purchaseModel.valuesFromChecklistBody(req.body)
          }
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/')
    }

    return next(err)
  }
})

router.post('/compras/:id/finalizar', async (req, res, next) => {
  try {
    const { summary } = await purchaseService.finishPurchase(req.user, req.params.id)
    const pending = summary.notBoughtCount + summary.unmarkedCount

    req.flash(
      'success',
      `Compra finalizada: ${summary.boughtCount} item(ns) comprado(s) e ${pending} continua(m) pendente(s). Total: R$ ${summary.totalSpentText}.`
    )
    return res.redirect('/')
  } catch (err) {
    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/')
    }
    return next(err)
  }
})

router.post('/compras/:id/cancelar', async (req, res, next) => {
  try {
    const purchase = await purchaseService.cancelPurchase(req.user, req.params.id)
    req.flash(
      'success',
      `Compra em "${purchase.storeName}" cancelada. Os itens continuam na lista.`
    )
    return res.redirect('/')
  } catch (err) {
    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/')
    }
    return next(err)
  }
})

module.exports = router
