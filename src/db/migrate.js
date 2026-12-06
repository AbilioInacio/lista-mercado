'use strict'

const fs = require('node:fs/promises')
const path = require('node:path')
const { pool } = require('./pool')

const MIGRATIONS_DIR = path.join(__dirname, 'migrations')

async function ensureControlTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `)
}

async function listApplied(client) {
  const { rows } = await client.query('SELECT version FROM schema_migrations')
  return new Set(rows.map((row) => row.version))
}

async function listMigrationFiles() {
  const files = await fs.readdir(MIGRATIONS_DIR)
  return files.filter((file) => file.endsWith('.sql')).sort()
}

/**
 * Aplica as migrations pendentes em ordem alfabética.
 * Cada arquivo roda em sua própria transação.
 */
async function runMigrations({ logger = console } = {}) {
  const client = await pool.connect()
  const applied = []

  try {
    await ensureControlTable(client)
    const alreadyApplied = await listApplied(client)

    for (const file of await listMigrationFiles()) {
      if (alreadyApplied.has(file)) continue

      const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf8')
      logger.log(`[migrate] aplicando ${file}`)

      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query(
          'INSERT INTO schema_migrations (version) VALUES ($1)',
          [file]
        )
        await client.query('COMMIT')
        applied.push(file)
      } catch (err) {
        await client.query('ROLLBACK')
        throw new Error(`Falha na migration ${file}: ${err.message}`, {
          cause: err
        })
      }
    }

    if (applied.length === 0) logger.log('[migrate] nenhuma migration pendente')

    return applied
  } finally {
    client.release()
  }
}

module.exports = { runMigrations }

if (require.main === module) {
  runMigrations()
    .then(() => pool.end())
    .catch(async (err) => {
      console.error(err.message)
      await pool.end().catch(() => {})
      process.exitCode = 1
    })
}
