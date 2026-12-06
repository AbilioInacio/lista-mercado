'use strict'

const db = require('../db/pool')
const familyModel = require('../models/family.model')

const COLUMNS = 'id, name, invite_code, created_by, created_at'

async function create({ name, inviteCode, createdBy = null }, client = db) {
  const { rows } = await client.query(
    `INSERT INTO families (name, invite_code, created_by)
     VALUES ($1, $2, $3)
     RETURNING ${COLUMNS}`,
    [name, inviteCode, createdBy]
  )
  return familyModel.fromRow(rows[0])
}

async function findById(id, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS} FROM families WHERE id = $1`,
    [id]
  )
  return familyModel.fromRow(rows[0])
}

async function findByInviteCode(inviteCode, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS} FROM families WHERE invite_code = $1`,
    [inviteCode]
  )
  return familyModel.fromRow(rows[0])
}

async function updateName(id, name, client = db) {
  await client.query('UPDATE families SET name = $2 WHERE id = $1', [id, name])
}

async function updateInviteCode(id, inviteCode, client = db) {
  await client.query('UPDATE families SET invite_code = $2 WHERE id = $1', [id, inviteCode])
}

async function setCreatedBy(id, userId, client = db) {
  await client.query('UPDATE families SET created_by = $2 WHERE id = $1', [id, userId])
}

async function seedCategories(familyId, client = db) {
  await client.query('SELECT seed_family_categories($1)', [familyId])
}

async function countItems(familyId, client = db) {
  const { rows } = await client.query(
    'SELECT count(*)::int AS total FROM items WHERE family_id = $1',
    [familyId]
  )
  return rows[0].total
}

async function remove(id, client = db) {
  await client.query('DELETE FROM families WHERE id = $1', [id])
}

module.exports = {
  create,
  findById,
  findByInviteCode,
  updateName,
  updateInviteCode,
  setCreatedBy,
  seedCategories,
  countItems,
  remove
}
