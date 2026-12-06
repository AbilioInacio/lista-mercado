'use strict'

const express = require('express')

const categoryService = require('../services/category.service')
const { requireFamily } = require('../middleware/auth')
const { ValidationError } = require('../models/errors')

const router = express.Router()

async function renderCategories(
  req,
  res,
  { status = 200, errors = {}, values = {}, editingId = null, openForm = false } = {}
) {
  const categories = await categoryService.listCategories(req.user)

  return res.status(status).render('categories/index', {
    title: 'Categorias',
    categories,
    errors,
    values,
    editingId,
    openForm
  })
}

router.use('/categorias', requireFamily)

router.get('/categorias', async (req, res, next) => {
  try {
    return await renderCategories(req, res)
  } catch (err) {
    return next(err)
  }
})

router.post('/categorias', async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.user, req.body)
    req.flash('success', `Categoria "${category.name}" criada.`)
    return res.redirect('/categorias')
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderCategories(req, res, {
          status: err.status,
          errors: err.fieldErrors || { form: err.message },
          values: { name: req.body.name || '' },
          openForm: true
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }
    return next(err)
  }
})

router.post('/categorias/:id/editar', async (req, res, next) => {
  try {
    const category = await categoryService.renameCategory(req.user, req.params.id, req.body)
    req.flash('success', `Categoria renomeada para "${category.name}".`)
    return res.redirect('/categorias')
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderCategories(req, res, {
          status: err.status,
          errors: err.fieldErrors || { form: err.message },
          values: { name: req.body.name || '' },
          editingId: req.params.id
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }
    return next(err)
  }
})

router.post('/categorias/:id/remover', async (req, res, next) => {
  try {
    const { category, itemCount } = await categoryService.removeCategory(
      req.user,
      req.params.id
    )

    req.flash(
      'success',
      itemCount > 0
        ? `Categoria "${category.name}" removida. ${itemCount} item(ns) ficaram sem categoria.`
        : `Categoria "${category.name}" removida.`
    )
    return res.redirect('/categorias')
  } catch (err) {
    return next(err)
  }
})

module.exports = router
