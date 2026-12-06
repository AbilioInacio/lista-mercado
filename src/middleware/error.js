'use strict'

const VIEW_BY_STATUS = {
  403: 'errors/403',
  404: 'errors/404',
  409: 'errors/409',
  429: 'errors/429'
}

const TITLE_BY_STATUS = {
  403: 'Acesso negado',
  404: 'Página não encontrada',
  409: 'Conflito',
  429: 'Muitas tentativas'
}

function notFound(req, res) {
  res.status(404).render('errors/404', {
    title: 'Página não encontrada',
    path: req.path
  })
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  const status = Number.isInteger(err.status) ? err.status : 500
  if (status >= 500) console.error('[error]', err)

  const view = VIEW_BY_STATUS[status] || 'errors/500'

  res.status(status).render(view, {
    title: TITLE_BY_STATUS[status] || 'Erro interno',
    path: req.path,
    message: status >= 500 && process.env.NODE_ENV === 'production' ? null : err.message
  })
}

module.exports = { notFound, errorHandler }
