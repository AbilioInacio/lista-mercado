'use strict'

const { Pool } = require('pg')
const env = require('../config/env')

const pool = new Pool({
  connectionString: env.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000
})

pool.on('error', (err) => {
  console.error('[db] erro inesperado no pool:', err.message)
})

/**
 * Executa uma query parametrizada.
 * Repositórios devem sempre passar parâmetros ($1, $2...).
 */
async function query(text, params) {
  return pool.query(text, params)
}

/**
 * Executa `fn` dentro de uma transação.
 * O callback recebe um client do pool e deve usá-lo em todas as queries.
 */
async function withTransaction(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

async function ping() {
  const { rows } = await pool.query('SELECT 1 AS ok')
  return rows[0].ok === 1
}

async function close() {
  await pool.end()
}

module.exports = { pool, query, withTransaction, ping, close }
