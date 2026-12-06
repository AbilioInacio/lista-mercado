'use strict'

const db = require('../db/pool')
const purchaseModel = require('../models/purchase.model')

const COLUMNS = 'id, family_id, store_name, status, started_by, started_at, finished_at, notes'

async function create({ familyId, storeName, notes, startedBy }, client = db) {
  const { rows } = await client.query(
    `INSERT INTO purchases (family_id, store_name, notes, started_by)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [familyId, storeName, notes, startedBy]
  )
  return purchaseModel.fromRow(rows[0])
}

async function findById(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT p.id, p.family_id, p.store_name, p.status, p.started_by,
            p.started_at, p.finished_at, p.notes,
            u.name AS started_by_name
     FROM purchases p
     LEFT JOIN users u ON u.id = p.started_by
     WHERE p.id = $1 AND p.family_id = $2`,
    [id, familyId]
  )
  return purchaseModel.fromRow(rows[0])
}

async function findOpenByFamily(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT p.id, p.family_id, p.store_name, p.status, p.started_by,
            p.started_at, p.finished_at, p.notes,
            u.name AS started_by_name
     FROM purchases p
     LEFT JOIN users u ON u.id = p.started_by
     WHERE p.family_id = $1 AND p.status = 'open'
     LIMIT 1`,
    [familyId]
  )
  return purchaseModel.fromRow(rows[0])
}

async function updateStore(id, familyId, storeName, client = db) {
  const { rows } = await client.query(
    `UPDATE purchases
     SET store_name = $3
     WHERE id = $1 AND family_id = $2 AND status = 'open'
     RETURNING ${COLUMNS}`,
    [id, familyId, storeName]
  )
  return purchaseModel.fromRow(rows[0])
}

async function finish(id, familyId, client = db) {
  const { rows } = await client.query(
    `UPDATE purchases
     SET status = 'finished', finished_at = now()
     WHERE id = $1 AND family_id = $2 AND status = 'open'
     RETURNING ${COLUMNS}`,
    [id, familyId]
  )
  return purchaseModel.fromRow(rows[0])
}

async function remove(id, familyId, client = db) {
  const { rows } = await client.query(
    `DELETE FROM purchases
     WHERE id = $1 AND family_id = $2 AND status = 'open'
     RETURNING id`,
    [id, familyId]
  )
  return rows[0] || null
}

module.exports = {
  create,
  findById,
  findOpenByFamily,
  updateStore,
  finish,
  remove
}
