'use strict'

/**
 * Expõe dados comuns a todas as views.
 * Deve rodar depois de `loadUser` e `flash`.
 */
function themeReturnTo(req) {
  if (req.method === 'GET') return req.originalUrl || req.path

  const referer = req.get('referer')
  if (!referer) return '/'

  try {
    const url = new URL(referer)
    if (url.host === req.get('host')) return url.pathname + url.search
  } catch {
    // Referer inválido: volta para a raiz.
  }

  return '/'
}

function locals(req, res, next) {
  res.locals.currentUser = req.user || null
  res.locals.currentPath = req.path
  res.locals.theme = (req.session && req.session.theme) || 'auto'
  res.locals.themeReturnTo = themeReturnTo(req)
  next()
}

module.exports = locals
