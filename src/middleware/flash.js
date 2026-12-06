'use strict'

/**
 * Flash em sessão.
 * As mensagens são lidas e removidas no início da requisição seguinte,
 * então o handler do POST deve gravar o flash e redirecionar.
 */
function flash(req, res, next) {
  req.flash = (type, message) => {
    if (!req.session) return
    if (!req.session.flash) req.session.flash = []
    req.session.flash.push({ type, message })
  }

  res.locals.flash = req.session && req.session.flash ? req.session.flash : []

  if (req.session && req.session.flash) {
    delete req.session.flash
  }

  next()
}

module.exports = flash
