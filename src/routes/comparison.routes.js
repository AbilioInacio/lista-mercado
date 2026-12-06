'use strict'

const express = require('express')

const comparisonService = require('../services/comparison.service')
const { requireFamily } = require('../middleware/auth')
const { ValidationError } = require('../models/errors')

const router = express.Router()

async function renderForm(
  req,
  res,
  { status = 200, rows, offerErrors = {}, formError = null, result = null, context = null } = {}
) {
  const base = context || (await comparisonService.getComparisonContext(req.user, req.query))

  return res.status(status).render('comparison/index', {
    title: 'Comparar ofertas',
    ...base,
    rows: rows || base.rows,
    offerErrors,
    formError,
    result
  })
}

router.get('/comparar', requireFamily, async (req, res, next) => {
  try {
    return await renderForm(req, res)
  } catch (err) {
    return next(err)
  }
})

router.post('/comparar', requireFamily, async (req, res, next) => {
  try {
    const { rows, result } = comparisonService.compare(req.body)
    return await renderForm(req, res, { rows, result })
  } catch (err) {
    if (err instanceof ValidationError) {
      try {
        return await renderForm(req, res, {
          status: err.status,
          rows: err.rows,
          offerErrors: err.offerErrors || {},
          formError:
            err.fieldErrors && err.fieldErrors.form ? err.fieldErrors.form : err.message
        })
      } catch (renderErr) {
        return next(renderErr)
      }
    }

    return next(err)
  }
})

module.exports = router
