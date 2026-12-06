'use strict'

const db = require('../db/pool')
const observationModel = require('../models/price-observation.model')

const COLUMNS = `id, family_id, item_id, store_id, store_name, kind,
  unit_price::text AS unit_price, quantity::text AS quantity, unit,
  package_quantity::text AS package_quantity, package_unit,
  observed_at, observed_by, note`

async function create(
  {
    familyId,
    itemId,
    storeId,
    storeName,
    kind,
    unitPrice,
    quantity,
    unit,
    packageQuantity,
    packageUnit,
    note,
    observedBy
  },
  client = db
) {
  const { rows } = await client.query(
    `INSERT INTO price_observations
       (family_id, item_id, store_id, store_name, kind, unit_price, quantity, unit,
        package_quantity, package_unit, note, observed_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING ${COLUMNS}`,
    [
      familyId,
      itemId,
      storeId || null,
      storeName,
      kind,
      unitPrice,
      quantity,
      unit,
      packageQuantity,
      packageUnit,
      note,
      observedBy || null
    ]
  )
  return observationModel.fromRow(rows[0])
}

async function listByItem(itemId, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS}
     FROM price_observations
     WHERE item_id = $1 AND family_id = $2
     ORDER BY observed_at DESC, id`,
    [itemId, familyId]
  )
  return rows.map((row) => observationModel.fromRow(row))
}

module.exports = {
  create,
  listByItem
}
