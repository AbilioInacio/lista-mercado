'use strict'

const db = require('../db/pool')
const purchaseModel = require('../models/purchase.model')

/**
 * Copia todos os itens pendentes da família para a compra.
 * Idempotente: itens já presentes são ignorados.
 */
async function syncPending(purchaseId, familyId, client = db) {
  const { rowCount } = await client.query(
    `INSERT INTO purchase_items (purchase_id, item_id, quantity)
     SELECT $1, i.id, i.quantity
     FROM items i
     WHERE i.family_id = $2 AND i.status = 'pending'
     ON CONFLICT (purchase_id, item_id) DO NOTHING`,
    [purchaseId, familyId]
  )
  return rowCount
}

async function listByPurchase(purchaseId, client = db) {
  const { rows } = await client.query(
    `SELECT pi.id, pi.purchase_id, pi.item_id, pi.bought,
            pi.quantity::text AS quantity, pi.price::text AS price, pi.note,
            pi.updated_by, pi.updated_at,
            i.name, i.priority, i.unit, i.category_id, i.notes AS item_notes,
            c.name AS category_name, c.position AS category_position,
            u.name AS updated_by_name
     FROM purchase_items pi
     JOIN items i ON i.id = pi.item_id
     LEFT JOIN categories c ON c.id = i.category_id
     LEFT JOIN users u ON u.id = pi.updated_by
     WHERE pi.purchase_id = $1
     ORDER BY c.position NULLS LAST,
              lower(c.name) NULLS LAST,
              i.priority,
              i.created_at,
              lower(i.name)`,
    [purchaseId]
  )
  return rows.map((row) => purchaseModel.fromItemRow(row))
}

async function summary(purchaseId, client = db) {
  const { rows } = await client.query(
    `SELECT count(*)::int AS total_items,
            count(*) FILTER (WHERE pi.bought IS TRUE)::int AS bought_count,
            count(*) FILTER (WHERE pi.bought IS FALSE)::int AS not_bought_count,
            count(*) FILTER (WHERE pi.bought IS NULL)::int AS unmarked_count,
            coalesce(sum(pi.price) FILTER (WHERE pi.bought IS TRUE), 0)::text AS total_spent
     FROM purchase_items pi
     WHERE pi.purchase_id = $1`,
    [purchaseId]
  )
  return purchaseModel.fromSummaryRow(rows[0])
}

async function updateState(
  purchaseId,
  familyId,
  itemId,
  { bought, quantity, price, note, updatedBy },
  client = db
) {
  const { rows } = await client.query(
    `UPDATE purchase_items pi
     SET bought = $4,
         quantity = $5,
         price = $6,
         note = $7,
         updated_by = $8,
         updated_at = now()
     FROM purchases p
     WHERE pi.purchase_id = $1
       AND p.id = pi.purchase_id
       AND p.family_id = $2
       AND p.status = 'open'
       AND pi.item_id = $3
     RETURNING pi.id, pi.purchase_id, pi.item_id, pi.bought,
               pi.quantity::text AS quantity, pi.price::text AS price, pi.note,
               pi.updated_by, pi.updated_at`,
    [purchaseId, familyId, itemId, bought, quantity, price, note, updatedBy]
  )
  return purchaseModel.fromItemRow(rows[0])
}

/**
 * Dá baixa nos itens comprados: status, data e quantidade comprada.
 * Itens não comprados ou sem marcação continuam pendentes.
 */
async function markBoughtItems(purchaseId, familyId, client = db) {
  const { rowCount } = await client.query(
    `UPDATE items i
     SET status = 'bought',
         bought_at = now(),
         updated_at = now(),
         quantity = pi.quantity
     FROM purchase_items pi
     WHERE pi.purchase_id = $1
       AND pi.item_id = i.id
       AND pi.bought IS TRUE
       AND i.family_id = $2
       AND i.status = 'pending'`,
    [purchaseId, familyId]
  )
  return rowCount
}

module.exports = {
  syncPending,
  listByPurchase,
  summary,
  updateState,
  markBoughtItems
}
