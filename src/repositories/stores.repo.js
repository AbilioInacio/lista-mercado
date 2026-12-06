'use strict'

const db = require('../db/pool')
const storeModel = require('../models/store.model')

const COLUMNS = 'id, family_id, name, created_at'

async function listByFamily(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}
     FROM stores
     WHERE family_id = $1
     ORDER BY lower(name), name`,
    [familyId]
  )
  return rows.map((row) => storeModel.fromRow(row))
}

async function findById(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}
     FROM stores
     WHERE id = $1 AND family_id = $2`,
    [id, familyId]
  )
  return storeModel.fromRow(rows[0])
}

/** Mesmo critério do índice único: caixa e espaços não diferenciam o mercado. */
async function findByName(familyId, name, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}
     FROM stores
     WHERE family_id = $1
       AND lower(regexp_replace(btrim(name), '\s+', ' ', 'g'))
           = lower(regexp_replace(btrim($2), '\s+', ' ', 'g'))`,
    [familyId, storeModel.normalizeName(name)]
  )
  return storeModel.fromRow(rows[0])
}

async function create({ familyId, name }, client = db) {
  const normalized = storeModel.validateStoreName(name)
  const { rows } = await client.query(
    `INSERT INTO stores (family_id, name)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING
     RETURNING ${COLUMNS}`,
    [familyId, normalized]
  )

  if (rows[0]) return storeModel.fromRow(rows[0])

  // Corrida: outra requisição criou o mesmo mercado entre a checagem e o INSERT.
  return findByName(familyId, normalized, client)
}

async function findOrCreate(familyId, name, client = db) {
  const normalized = storeModel.validateStoreName(name)
  return (await findByName(familyId, normalized, client)) ||
    create({ familyId, name: normalized }, client)
}

module.exports = {
  listByFamily,
  findById,
  findByName,
  create,
  findOrCreate
}
