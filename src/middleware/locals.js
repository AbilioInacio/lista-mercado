'use strict'

/**
 * Expõe dados comuns a todas as views.
 * Deve rodar depois de `loadUser` e `flash`.
 */
function locals(req, res, next) {
  res.locals.currentUser = req.user || null
  res.locals.currentPath = req.path
  next()
}

module.exports = locals
