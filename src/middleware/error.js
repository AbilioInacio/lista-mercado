'use strict'

function notFound(req, res) {
  res.status(404).render('errors/404', {
    title: 'Página não encontrada',
    path: req.path
  })
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  const status = err.status === 404 ? 404 : 500
  if (status >= 500) console.error('[error]', err)

  res.status(status).render(`errors/${status}`, {
    title: status === 404 ? 'Página não encontrada' : 'Erro interno',
    message: status >= 500 && process.env.NODE_ENV === 'production' ? null : err.message
  })
}

module.exports = { notFound, errorHandler }
