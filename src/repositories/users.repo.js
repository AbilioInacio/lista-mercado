'use strict'

const db = require('../db/pool')
const userModel = require('../models/user.model')

const COLUMNS = 'id, name, email, family_id, created_at'

async function findById(id, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS} FROM users WHERE id = $1`,
    [id]
  )
  return userModel.fromRow(rows[0])
}

async function findByEmail(email, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}, password_hash FROM users WHERE lower(email) = $1`,
    [email]
  )
  return userModel.fromRow(rows[0], { withSecret: true })
}

async function create({ name, email, passwordHash, familyId }, client = db) {
  const { rows } = await client.query(
    `INSERT INTO users (name, email, password_hash, family_id)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [name, email, passwordHash, familyId]
  )
  return userModel.fromRow(rows[0])
}

async function setFamily(id, familyId, client = db) {
  await client.query('UPDATE users SET family_id = $2 WHERE id = $1', [id, familyId])
}

async function listByFamily(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS} FROM users WHERE family_id = $1 ORDER BY lower(name), created_at`,
    [familyId]
  )
  return rows.map((row) => userModel.fromRow(row))
}

async function countByFamily(familyId, client = db) {
  const { rows } = await client.query(
    'SELECT count(*)::int AS total FROM users WHERE family_id = $1',
    [familyId]
  )
  return rows[0].total
}

/** Remove todos os usuários de uma família (usado pelo seed de demonstração). */
async function removeByFamily(familyId, client = db) {
  const { rowCount } = await client.query('DELETE FROM users WHERE family_id = $1', [familyId])
  return rowCount
}

module.exports = {
  findById,
  findByEmail,
  create,
  setFamily,
  listByFamily,
  countByFamily,
  removeByFamily
}
