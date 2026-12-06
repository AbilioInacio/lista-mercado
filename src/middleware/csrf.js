'use strict'

const crypto = require('node:crypto')

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function ensureToken(req) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex')
  }
  return req.session.csrfToken
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

/**
 * Token CSRF por sessão (synchronizer token pattern).
 * GET/HEAD garante o token; POST/PUT/PATCH/DELETE exigem `_csrf` válido.
 */
function csrf(req, res, next) {
  // Garante o token antes de validar: páginas de erro (403) também precisam dele.
  res.locals.csrfToken = ensureToken(req)

  if (!SAFE_METHODS.has(req.method)) {
    const sent = (req.body && req.body._csrf) || req.get('x-csrf-token')
    const expected = req.session && req.session.csrfToken

    if (!expected || !sent || !safeEqual(sent, expected)) {
      return res.status(403).render('errors/403', {
        title: 'Acesso negado',
        message:
          'Sua sessão expirou ou o formulário é inválido. Recarregue a página e tente novamente.'
      })
    }
  }

  return next()
}

module.exports = csrf
