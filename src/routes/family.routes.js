'use strict'

const express = require('express')

const familyService = require('../services/family.service')
const { requireAuth } = require('../middleware/auth')
const { ValidationError, ForbiddenError } = require('../models/errors')

const router = express.Router()

router.use('/familia', requireAuth)

router.get('/familia', async (req, res, next) => {
  try {
    const { family, members } = await familyService.getOverview(req.user)
    return res.render('family/index', { title: 'Família', family, members })
  } catch (err) {
    return next(err)
  }
})

router.post('/familia/renomear', async (req, res, next) => {
  try {
    await familyService.renameFamily(req.user, req.body.name)
    req.flash('success', 'Nome da família atualizado.')
    return res.redirect('/familia')
  } catch (err) {
    if (err instanceof ValidationError) {
      req.flash('error', err.fieldErrors.name || err.message)
      return res.redirect('/familia')
    }
    return next(err)
  }
})

router.post('/familia/codigo', async (req, res, next) => {
  try {
    await familyService.rotateInviteCode(req.user)
    req.flash('success', 'Novo código gerado. O código anterior não funciona mais.')
    return res.redirect('/familia')
  } catch (err) {
    return next(err)
  }
})

router.get('/familia/entrar', async (req, res, next) => {
  try {
    const context = await familyService.getJoinContext(req.user)
    return res.render('family/entrar', {
      title: 'Entrar em outra família',
      ...context,
      errors: {},
      values: {}
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/familia/entrar', async (req, res, next) => {
  const values = { code: req.body.code || '' }
  const confirm = req.body.confirm === '1' || req.body.confirm === 'on'

  try {
    const family = await familyService.joinByCode(req.user, {
      code: req.body.code,
      confirm
    })

    req.flash('success', `Você entrou na família "${family.name}".`)
    return res.redirect('/familia')
  } catch (err) {
    if (err instanceof ValidationError || err instanceof ForbiddenError) {
      const context = await familyService.getJoinContext(req.user).catch(() => ({
        currentFamily: null,
        memberCount: 0,
        itemCount: 0,
        canSwitch: true,
        hasItems: false
      }))

      return res.status(err.status).render('family/entrar', {
        title: 'Entrar em outra família',
        ...context,
        errors: err.fieldErrors || { form: err.message },
        values
      })
    }
    return next(err)
  }
})

module.exports = router
