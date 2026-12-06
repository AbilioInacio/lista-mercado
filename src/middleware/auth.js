'use strict'

const usersRepo = require('../repositories/users.repo')
const userModel = require('../models/user.model')

/**
 * Carrega o usuário da sessão em `req.user` (sem senha).
 * Roda em toda requisição que passa pelo sessionMiddleware.
 */
async function loadUser(req, res, next) {
  try {
    req.user = null

    if (!req.session || !req.session.userId) return next()

    const user = await usersRepo.findById(req.session.userId)
    if (!user) {
      req.session.userId = null
      return next()
    }

    req.user = userModel.toPublic(user)
    return next()
  } catch (err) {
    return next(err)
  }
}

function requireAuth(req, res, next) {
  if (!req.user) return res.redirect('/login')
  return next()
}

function requireFamily(req, res, next) {
  if (!req.user) return res.redirect('/login')
  if (!req.user.familyId) return res.redirect('/familia')
  return next()
}

function redirectIfAuth(req, res, next) {
  if (req.user) return res.redirect('/familia')
  return next()
}

module.exports = { loadUser, requireAuth, requireFamily, redirectIfAuth }
