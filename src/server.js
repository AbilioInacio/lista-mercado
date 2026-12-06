'use strict'

const env = require('./config/env')
const app = require('./app')
const db = require('./db/pool')
const { runMigrations } = require('./db/migrate')

async function start() {
  try {
    await db.ping()
  } catch (err) {
    console.error('[boot] não foi possível conectar ao Postgres:', err.message)
    process.exit(1)
  }

  if (env.runMigrations) {
    await runMigrations()
  }

  const server = app.listen(env.port, () => {
    console.log(`[boot] ${env.nodeEnv} em ${env.appUrl} (porta ${env.port})`)
  })

  const shutdown = (signal) => {
    console.log(`[shutdown] ${signal} recebido, encerrando...`)
    server.close(async () => {
      await db.close().catch(() => {})
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 10_000).unref()
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

start().catch((err) => {
  console.error('[boot] falha ao iniciar:', err)
  process.exit(1)
})
