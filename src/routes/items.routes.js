'use strict'

const express = require('express')

const itemService = require('../services/item.service')
const { requireFamily } = require('../middleware/auth')
const { ValidationError } = require('../models/errors')

const router = express.Router()

async function renderList(req, res, { status = 200, errors = {}, values, openForm = false } = {}) {
  const board = await itemService.getBoard(req.user, {})

  return res.status(status).render('items/index', {
    title: 'Lista de compras',
    ...board,
    errors,
    values: values || itemService.emptyValues(),
    openForm
  })
}

router.get('/', requireFamily, async (req, res, next) => {
  try {
    const board = await itemService.getBoard(req.user, req.query)

    return res.render('items/index', {
      title: 'Lista de compras',
      ...board,
      errors: {},
      values: itemService.emptyValues(),
      openForm: false
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/itens', requireFamily, async (req, res, next) => {
  const values = itemService.valuesFromBody(req.body)

  try {
    const item = await itemService.createItem(req.user, req.body)
    req.flash('success', `"${item.name}" foi adicionado à lista.`)
    return res.redirect('/')
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderList(req, res, {
          status: err.status,
          errors: err.fieldErrors || { form: err.message },
          values,
          openForm: true
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }
    return next(err)
  }
})

router.get('/itens/:id/editar', requireFamily, async (req, res, next) => {
  try {
    const context = await itemService.getItemForm(req.user, req.params.id)

    return res.render('items/form', {
      title: 'Editar item',
      ...context,
      errors: {}
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/itens/:id/editar', requireFamily, async (req, res, next) => {
  try {
    const item = await itemService.updateItem(req.user, req.params.id, req.body)
    req.flash('success', `"${item.name}" foi atualizado.`)
    return res.redirect('/')
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        const context = await itemService.getItemForm(req.user, req.params.id)
        return res.status(err.status).render('items/form', {
          title: 'Editar item',
          ...context,
          values: itemService.valuesFromBody(req.body),
          errors: err.fieldErrors || { form: err.message }
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }
    return next(err)
  }
})

router.post('/itens/:id/remover', requireFamily, async (req, res, next) => {
  try {
    const item = await itemService.removeItem(req.user, req.params.id)
    req.flash('success', `"${item.name}" foi removido da lista.`)
    return res.redirect('/')
  } catch (err) {
    return next(err)
  }
})

module.exports = router
