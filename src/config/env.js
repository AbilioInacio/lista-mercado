'use strict'

const path = require('node:path')
const dotenv = require('dotenv')

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') })

const REQUIRED = ['DATABASE_URL', 'SESSION_SECRET']

function toBool(value, fallback = false) {
  if (value === undefined || value === '') return fallback
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase())
}

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

const missing = REQUIRED.filter((key) => {
  const value = process.env[key]
  return !value || value.trim() === ''
})

if (missing.length > 0) {
  throw new Error(
    `Variáveis de ambiente obrigatórias ausentes: ${missing.join(', ')}. ` +
      'Copie .env.example para .env e preencha os valores.'
  )
}

const nodeEnv = process.env.NODE_ENV || 'development'
const port = toInt(process.env.PORT, 3000)

const env = Object.freeze({
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  port,
  databaseUrl: process.env.DATABASE_URL,
  sessionSecret: process.env.SESSION_SECRET,
  appUrl: process.env.APP_URL || `http://localhost:${port}`,
  bcryptRounds: toInt(process.env.BCRYPT_ROUNDS, 12),
  runMigrations: toBool(process.env.RUN_MIGRATIONS, false)
})

module.exports = env
