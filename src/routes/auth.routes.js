'use strict'

const express = require('express')

const authService = require('../services/auth.service')
const { redirectIfAuth } = require('../middleware/auth')
const { regenerateSession } = require('../middleware/session')
const rateLimit = require('../middleware/rate-limit')
const {
  ValidationError,
  ConflictError,
  UnauthorizedError
} = require('../models/errors')

const router = express.Router()

const LOGIN_LIMIT = { max: 5, windowMs: 15 * 60 * 1000 }
const REGISTER_LIMIT = { max: 10, windowMs: 60 * 60 * 1000 }

router.get('/registro', redirectIfAuth, (req, res) => {
  res.render('auth/registro', { title: 'Criar conta', errors: {}, values: {} })
})

router.post('/registro', redirectIfAuth, async (req, res, next) => {
  const values = { name: req.body.name || '', email: req.body.email || '' }
  const key = rateLimit.buildKey(req, 'registro')

  if (rateLimit.isBlocked(key, REGISTER_LIMIT)) {
    return res.status(429).render('errors/429', { title: 'Muitas tentativas' })
  }
  rateLimit.registerHit(key, REGISTER_LIMIT)

  try {
    const { user } = await authService.register(req.body)

    const theme = req.session.theme
    await regenerateSession(req)
    req.session.userId = user.id
    if (theme) req.session.theme = theme
    req.flash('success', `Conta criada. Bem-vindo(a), ${user.name.split(' ')[0]}!`)

    return res.redirect('/familia')
  } catch (err) {
    if (err instanceof ValidationError || err instanceof ConflictError) {
      return res.status(err.status).render('auth/registro', {
        title: 'Criar conta',
        errors: err.fieldErrors || { form: err.message },
        values
      })
    }
    return next(err)
  }
})

router.get('/login', redirectIfAuth, (req, res) => {
  res.render('auth/login', { title: 'Entrar', errors: {}, values: {} })
})

router.post('/login', redirectIfAuth, async (req, res, next) => {
  const values = { email: req.body.email || '' }
  const key = rateLimit.buildKey(req, `login|${values.email}`)

  if (rateLimit.isBlocked(key, LOGIN_LIMIT)) {
    return res.status(429).render('errors/429', { title: 'Muitas tentativas' })
  }

  try {
    const user = await authService.login(req.body)

    rateLimit.clear(key)
    const theme = req.session.theme
    await regenerateSession(req)
    req.session.userId = user.id
    if (theme) req.session.theme = theme
    req.flash('success', `Bem-vindo(a) de volta, ${user.name.split(' ')[0]}!`)

    return res.redirect('/familia')
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      rateLimit.registerHit(key, LOGIN_LIMIT)
      return res.status(401).render('auth/login', {
        title: 'Entrar',
        errors: { form: err.message },
        values
      })
    }

    if (err instanceof ValidationError) {
      return res.status(400).render('auth/login', {
        title: 'Entrar',
        errors: err.fieldErrors,
        values
      })
    }

    return next(err)
  }
})

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err)

    res.clearCookie('sid')
    return res.redirect('/login')
  })
})

module.exports = router
