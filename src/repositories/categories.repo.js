'use strict'

const db = require('../db/pool')
const categoryModel = require('../models/category.model')

const COLUMNS = 'c.id, c.family_id, c.name, c.position, c.created_at'

async function listByFamily(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS},
            count(i.id) FILTER (WHERE i.status = 'pending')::int AS item_count
     FROM categories c
     LEFT JOIN items i ON i.category_id = c.id
     WHERE c.family_id = $1
     GROUP BY c.id
     ORDER BY c.position, lower(c.name)`,
    [familyId]
  )
  return rows.map((row) => categoryModel.fromRow(row))
}

async function findById(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS} FROM categories c WHERE c.id = $1 AND c.family_id = $2`,
    [id, familyId]
  )
  return categoryModel.fromRow(rows[0])
}

async function findByName(familyId, name, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}
     FROM categories c
     WHERE c.family_id = $1 AND lower(c.name) = lower($2)`,
    [familyId, name]
  )
  return categoryModel.fromRow(rows[0])
}

async function create({ familyId, name, position = 50 }, client = db) {
  const { rows } = await client.query(
    `INSERT INTO categories (family_id, name, position)
     VALUES ($1, $2, $3)
     RETURNING id, family_id, name, position, created_at`,
    [familyId, name, position]
  )
  return categoryModel.fromRow(rows[0])
}

async function updateName(id, familyId, name, client = db) {
  const { rows } = await client.query(
    `UPDATE categories
     SET name = $3
     WHERE id = $1 AND family_id = $2
     RETURNING id, family_id, name, position, created_at`,
    [id, familyId, name]
  )
  return categoryModel.fromRow(rows[0])
}

async function countItems(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT count(*)::int AS total
     FROM items i
     JOIN categories c ON c.id = i.category_id
     WHERE c.id = $1 AND c.family_id = $2`,
    [id, familyId]
  )
  return rows[0].total
}

async function remove(id, familyId, client = db) {
  await client.query('DELETE FROM categories WHERE id = $1 AND family_id = $2', [
    id,
    familyId
  ])
}

module.exports = {
  listByFamily,
  findById,
  findByName,
  create,
  updateName,
  countItems,
  remove
}
