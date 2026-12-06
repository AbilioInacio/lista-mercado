'use strict'

const db = require('../db/pool')
const itemModel = require('../models/item.model')

const COLUMNS = `i.id, i.family_id, i.name, i.product_name, i.brand, i.is_package,
  i.package_quantity::text AS package_quantity, i.package_unit,
  i.category_id, i.priority, i.quantity::text AS quantity, i.unit, i.status,
  i.notes, i.created_by, i.created_at, i.updated_at, i.bought_at`
const RETURNING_COLUMNS = `id, family_id, name, product_name, brand, is_package,
  package_quantity::text AS package_quantity, package_unit,
  category_id, priority, quantity::text AS quantity, unit, status, notes,
  created_by, created_at, updated_at, bought_at`

/**
 * Itens pendentes da família, já com nome da categoria e do autor.
 * Filtros opcionais: categoria, prioridade e autor (sempre validados antes).
 */
async function listPending(familyId, filters = {}, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS},
            c.name AS category_name,
            c.position AS category_position,
            u.name AS author_name
     FROM items i
     LEFT JOIN categories c ON c.id = i.category_id
     LEFT JOIN users u ON u.id = i.created_by
     WHERE i.family_id = $1
       AND i.status = 'pending'
       AND ($2::uuid IS NULL OR i.category_id = $2)
       AND ($3::smallint IS NULL OR i.priority = $3)
       AND ($4::uuid IS NULL OR i.created_by = $4)
     ORDER BY c.position NULLS LAST,
              lower(c.name) NULLS LAST,
              i.priority,
              i.created_at,
              lower(i.name)`,
    [
      familyId,
      filters.categoryId || null,
      filters.priority || null,
      filters.authorId || null
    ]
  )
  return rows.map((row) => itemModel.fromRow(row))
}

async function listAuthors(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT id, name
     FROM users
     WHERE family_id = $1
     ORDER BY lower(name), created_at`,
    [familyId]
  )
  return rows.map((row) => ({ id: row.id, name: row.name }))
}

async function findById(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ${COLUMNS},
            c.name AS category_name,
            c.position AS category_position,
            u.name AS author_name
     FROM items i
     LEFT JOIN categories c ON c.id = i.category_id
     LEFT JOIN users u ON u.id = i.created_by
     WHERE i.id = $1 AND i.family_id = $2`,
    [id, familyId]
  )
  return itemModel.fromRow(rows[0])
}

async function create(
  {
    familyId,
    name,
    productName,
    brand,
    isPackage,
    packageQuantity,
    packageUnit,
    categoryId,
    priority,
    quantity,
    unit,
    notes,
    createdBy
  },
  client = db
) {
  const { rows } = await client.query(
    `INSERT INTO items
       (family_id, name, product_name, brand, is_package, package_quantity, package_unit,
        category_id, priority, quantity, unit, notes, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING ${RETURNING_COLUMNS}`,
    [
      familyId,
      name,
      productName || name,
      brand,
      Boolean(isPackage),
      packageQuantity,
      packageUnit,
      categoryId,
      priority,
      quantity,
      unit,
      notes,
      createdBy
    ]
  )
  return itemModel.fromRow(rows[0])
}

async function update(
  id,
  familyId,
  {
    name,
    productName,
    brand,
    isPackage,
    packageQuantity,
    packageUnit,
    categoryId,
    priority,
    quantity,
    unit,
    notes
  },
  client = db
) {
  const { rows } = await client.query(
    `UPDATE items
     SET name = $3,
         product_name = $4,
         brand = $5,
         is_package = $6,
         package_quantity = $7,
         package_unit = $8,
         category_id = $9,
         priority = $10,
         quantity = $11,
         unit = $12,
         notes = $13,
         updated_at = now()
     WHERE id = $1 AND family_id = $2
     RETURNING ${RETURNING_COLUMNS}`,
    [
      id,
      familyId,
      name,
      productName || name,
      brand,
      Boolean(isPackage),
      packageQuantity,
      packageUnit,
      categoryId,
      priority,
      quantity,
      unit,
      notes
    ]
  )
  return itemModel.fromRow(rows[0])
}

async function remove(id, familyId, client = db) {
  const { rows } = await client.query(
    `DELETE FROM items
     WHERE id = $1 AND family_id = $2
     RETURNING ${RETURNING_COLUMNS}`,
    [id, familyId]
  )
  return itemModel.fromRow(rows[0])
}

/**
 * Volta um item comprado para a lista. O `id` e todo o histórico
 * (`purchase_items` e view `item_prices`) são preservados.
 * Só altera itens da família que estejam com status 'bought'.
 */
async function reactivate(id, familyId, client = db) {
  const { rows } = await client.query(
    `UPDATE items
     SET status = 'pending',
         bought_at = NULL,
         updated_at = now()
     WHERE id = $1
       AND family_id = $2
       AND status = 'bought'
     RETURNING ${RETURNING_COLUMNS}`,
    [id, familyId]
  )
  return itemModel.fromRow(rows[0])
}

async function countPending(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT count(*)::int AS total
     FROM items
     WHERE family_id = $1 AND status = 'pending'`,
    [familyId]
  )
  return rows[0].total
}

module.exports = {
  listPending,
  listAuthors,
  findById,
  create,
  update,
  remove,
  reactivate,
  countPending
}
