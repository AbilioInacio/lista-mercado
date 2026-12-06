'use strict'

const session = require('express-session')
const PgSession = require('connect-pg-simple')(session)

const env = require('../config/env')
const { pool } = require('../db/pool')

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

const sessionMiddleware = session({
  store: new PgSession({
    pool,
    tableName: 'session',
    createTableIfMissing: false
  }),
  secret: env.sessionSecret,
  name: 'sid',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: THIRTY_DAYS_MS
  }
})

/**
 * Recria a sessão (anti session fixation).
 * Deve ser chamado antes de gravar o userId no login/registro.
 */
function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()))
  })
}

module.exports = { sessionMiddleware, regenerateSession }
