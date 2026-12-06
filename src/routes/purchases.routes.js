'use strict'

const express = require('express')

const purchaseService = require('../services/purchase.service')
const purchaseModel = require('../models/purchase.model')
const { requireFamily } = require('../middleware/auth')
const { ValidationError, ConflictError } = require('../models/errors')

const router = express.Router()

const FILTER_KEYS = ['category', 'priority', 'author', 'q', 'situation']
const LIST_FILTER_KEYS = ['category', 'priority', 'author']

function queryString(req, keys) {
  const params = new URLSearchParams()

  for (const key of keys) {
    const value = req.query[key]
    if (value !== undefined && value !== null && String(value) !== '') {
      params.set(key, String(value))
    }
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

function renderCartPage(req, res, context, extra = {}) {
  return res.status(extra.status || 200).render('purchases/cart', {
    title: `Carrinho em ${context.purchase.storeName}`,
    ...context,
    filterQuery: queryString(req, FILTER_KEYS),
    itemErrors: extra.itemErrors || {},
    itemOverrides: extra.itemOverrides || null,
    storeErrors: extra.storeErrors || {},
    addItemErrors: extra.addItemErrors || {},
    addItemValues: extra.addItemValues || null
  })
}

async function renderStart(req, res, { status = 200, errors = {}, values } = {}) {
  const context = await purchaseService.getCart(req.user, {})

  if (context.purchase) return res.redirect('/carrinho')

  return res.status(status).render('purchases/start', {
    title: 'Meu carrinho',
    ...context,
    errors,
    values: values || purchaseModel.emptyStartValues()
  })
}

router.use('/carrinho', requireFamily)
router.use('/compras', requireFamily)

router.get('/carrinho', async (req, res, next) => {
  try {
    const context = await purchaseService.getCart(req.user, req.query)

    if (!context.purchase) {
      return res.render('purchases/start', {
        title: 'Meu carrinho',
        ...context,
        errors: {},
        values: purchaseModel.emptyStartValues()
      })
    }

    return renderCartPage(req, res, context)
  } catch (err) {
    return next(err)
  }
})

router.post('/carrinho', async (req, res, next) => {
  const values = purchaseModel.valuesFromStartBody(req.body)

  try {
    const purchase = await purchaseService.startCart(req.user, req.body)
    req.flash('success', `Carrinho aberto em "${purchase.storeName}".`)
    return res.redirect('/carrinho')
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
      const context = await purchaseService.getCart(req.user, {}).catch(() => null)

      if (context && context.purchase) {
        req.flash('warning', err.message)
        return res.redirect('/carrinho')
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

router.post('/carrinho/:id/loja', async (req, res, next) => {
  try {
    const purchase = await purchaseService.updateStore(req.user, req.params.id, req.body)
    req.flash('success', `Loja atualizada para "${purchase.storeName}".`)
    return res.redirect(`/carrinho${queryString(req, FILTER_KEYS)}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        const context = await purchaseService.getCart(req.user, req.query)
        if (!context.purchase) return res.redirect('/carrinho')

        return renderCartPage(req, res, context, {
          status: err.status,
          storeErrors: err.fieldErrors || { form: err.message }
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }

    return next(err)
  }
})

router.post('/carrinho/:id/salvar', async (req, res, next) => {
  const values = purchaseModel.cartValuesFromBody(req.body)

  try {
    const { savedCount } = await purchaseService.saveCart(req.user, req.params.id, req.body)
    req.flash(
      'success',
      savedCount === 1
        ? '1 item salvo no carrinho.'
        : `${savedCount} itens salvos no carrinho.`
    )
    const nextPath = purchaseModel.safeNextPath(req.body.next)
    return res.redirect(nextPath || `/carrinho${queryString(req, FILTER_KEYS)}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        const context = await purchaseService.getCart(req.user, req.query)
        if (!context.purchase) return res.redirect('/carrinho')

        return renderCartPage(req, res, context, {
          status: err.status,
          itemErrors: err.itemErrors || {},
          itemOverrides: values
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }

    return next(err)
  }
})

router.post('/carrinho/:id/itens', async (req, res, next) => {
  const values = {
    name: req.body.name || '',
    categoryId: req.body.categoryId || '',
    priority: req.body.priority || '',
    quantity: req.body.quantity || '1',
    unit: req.body.unit || 'un',
    notes: req.body.notes || '',
    price: req.body.price || ''
  }

  try {
    const { item } = await purchaseService.addItemToCart(req.user, req.params.id, req.body)
    req.flash('success', `"${item.name}" adicionado à lista e ao carrinho.`)
    return res.redirect(`/carrinho${queryString(req, FILTER_KEYS)}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      const fieldErrors = { ...(err.fieldErrors || {}) }
      if (fieldErrors.unitPrice) {
        fieldErrors.price = fieldErrors.unitPrice
        delete fieldErrors.unitPrice
      }

      try {
        const context = await purchaseService.getCart(req.user, req.query)
        if (!context.purchase) return res.redirect('/carrinho')

        return renderCartPage(req, res, context, {
          status: err.status,
          addItemErrors: fieldErrors,
          addItemValues: values
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }

    return next(err)
  }
})

/**
 * “Peguei”: salva o lote e marca aquele item como “No carrinho”.
 * Os demais valores digitados no formulário também são salvos.
 */
router.post('/carrinho/:id/pegar/:itemId', async (req, res, next) => {
  try {
    const { savedCount } = await purchaseService.markItemBought(
      req.user,
      req.params.id,
      req.params.itemId,
      req.body
    )
    req.flash(
      'success',
      savedCount === 1
        ? '1 item salvo no carrinho.'
        : `${savedCount} itens salvos no carrinho.`
    )
    return res.redirect(`/carrinho${queryString(req, FILTER_KEYS)}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        const context = await purchaseService.getCart(req.user, req.query)
        if (!context.purchase) return res.redirect('/carrinho')

        return renderCartPage(req, res, context, {
          status: err.status,
          itemErrors: err.itemErrors || {},
          itemOverrides: purchaseModel.cartValuesFromBody(req.body)
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }

    return next(err)
  }
})

router.post('/carrinho/:id/finalizar', async (req, res, next) => {
  const values = purchaseModel.cartValuesFromBody(req.body)

  try {
    const { summary } = await purchaseService.finishCart(req.user, req.params.id, req.body)
    const pending = summary.notBoughtCount + summary.unmarkedCount

    req.flash(
      'success',
      `Compra finalizada: ${summary.selectedCount} item(ns) no carrinho e ${pending} continua(m) pendente(s). Total previsto: R$ ${summary.estimatedTotalText}.`
    )
    return res.redirect(`/${queryString(req, LIST_FILTER_KEYS)}`)
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        const context = await purchaseService.getCart(req.user, req.query)
        if (!context.purchase) return res.redirect('/carrinho')

        return renderCartPage(req, res, context, {
          status: err.status,
          itemErrors: err.itemErrors || {},
          itemOverrides: values
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }

    return next(err)
  }
})

router.post('/carrinho/:id/cancelar', async (req, res, next) => {
  try {
    const purchase = await purchaseService.cancelPurchase(req.user, req.params.id)
    req.flash(
      'success',
      `Carrinho em "${purchase.storeName}" cancelado. Os itens continuam na lista.`
    )
    return res.redirect('/')
  } catch (err) {
    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }
    return next(err)
  }
})

router.get('/compras/nova', (req, res) => res.redirect('/carrinho'))

router.get('/compras/:id', (req, res) => res.redirect('/carrinho'))

// Compatibilidade com o formulário antigo do checklist (M3).
router.post('/compras/:id/itens/:itemId', async (req, res, next) => {
  try {
    await purchaseService.saveItemState(
      req.user,
      req.params.id,
      req.params.itemId,
      req.body
    )
    return res.redirect('/carrinho')
  } catch (err) {
    if (err instanceof ConflictError) {
      req.flash('warning', err.message)
      return res.redirect('/carrinho')
    }
    return next(err)
  }
})

module.exports = router
