'use strict'

const db = require('../db/pool')
const purchaseModel = require('../models/purchase.model')

/**
 * Copia todos os itens pendentes da família para a compra.
 * Idempotente: itens já presentes são ignorados.
 */
async function syncPending(purchaseId, familyId, client = db) {
  const { rowCount } = await client.query(
    `INSERT INTO purchase_items
       (purchase_id, item_id, quantity, unit, package_quantity, package_unit)
     SELECT $1, i.id, i.quantity, i.unit, i.package_quantity, i.package_unit
     FROM items i
     WHERE i.family_id = $2 AND i.status = 'pending'
     ON CONFLICT (purchase_id, item_id) DO NOTHING`,
    [purchaseId, familyId]
  )
  return rowCount
}

async function listByPurchase(purchaseId, familyId, filters = {}, client = db) {
  const { rows } = await client.query(
    `SELECT pi.id, pi.purchase_id, pi.item_id, pi.bought,
            pi.quantity::text AS quantity, pi.price::text AS price,
            pi.unit_price::text AS unit_price, pi.unit AS purchase_unit, pi.note,
            pi.updated_by, pi.updated_at,
            i.name, i.product_name, i.brand, i.is_package, i.priority, i.unit,
            i.category_id, i.notes AS item_notes,
            coalesce(pi.package_quantity, i.package_quantity)::text AS package_quantity,
            coalesce(pi.package_unit, i.package_unit) AS package_unit,
            c.name AS category_name, c.position AS category_position,
            u.name AS updated_by_name,
            last_price.unit_price::text AS last_unit_price,
            last_price.store_name AS last_store_name,
            last_price.finished_at AS last_finished_at,
            last_price.bought AS last_bought
     FROM purchase_items pi
     JOIN purchases p ON p.id = pi.purchase_id
     JOIN items i ON i.id = pi.item_id
     LEFT JOIN categories c ON c.id = i.category_id
     LEFT JOIN users u ON u.id = pi.updated_by
     LEFT JOIN LATERAL (
       SELECT h.unit_price, h.store_name, h.finished_at, h.bought
       FROM item_price_history h
       WHERE h.item_id = i.id
         AND h.family_id = i.family_id
       ORDER BY h.finished_at DESC, h.source
       LIMIT 1
     ) last_price ON true
     WHERE pi.purchase_id = $1
       AND p.family_id = $2
       AND ($3::uuid IS NULL OR i.category_id = $3)
       AND ($4::smallint IS NULL OR i.priority = $4)
       AND ($5::uuid IS NULL OR i.created_by = $5)
       AND ($6::text IS NULL OR i.name ILIKE '%' || $6 || '%')
       AND (
         $7::text IS NULL
         OR ($7 = 'bought' AND pi.bought IS TRUE)
         OR ($7 = 'not_bought' AND pi.bought IS FALSE)
         OR ($7 = 'unmarked' AND pi.bought IS NULL)
       )
     ORDER BY c.position NULLS LAST,
              lower(c.name) NULLS LAST,
              i.priority,
              i.created_at,
              lower(i.name)`,
    [
      purchaseId,
      familyId,
      filters.categoryId || null,
      filters.priority || null,
      filters.authorId || null,
      filters.search || null,
      filters.situation || null
    ]
  )
  return rows.map((row) => purchaseModel.fromItemRow(row))
}

async function summary(purchaseId, client = db) {
  const { rows } = await client.query(
    `SELECT count(*)::int AS total_items,
            count(*) FILTER (WHERE pi.bought IS TRUE)::int AS bought_count,
            count(*) FILTER (WHERE pi.bought IS FALSE)::int AS not_bought_count,
            count(*) FILTER (WHERE pi.bought IS NULL)::int AS unmarked_count,
            count(*) FILTER (WHERE pi.bought IS TRUE)::int AS selected_count,
            coalesce(sum(pi.price) FILTER (WHERE pi.bought IS TRUE), 0)::text AS total_spent,
            coalesce(sum(pi.price) FILTER (WHERE pi.bought IS TRUE), 0)::text AS estimated_total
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
  { bought, quantity, price, note, updatedBy, unit },
  client = db
) {
  const { rows } = await client.query(
    `UPDATE purchase_items pi
     SET bought = $4,
         quantity = $5,
         price = $6,
         unit_price = CASE
           WHEN $6::numeric IS NULL THEN NULL
           ELSE round($6::numeric / NULLIF($5::numeric, 0), 2)
         END,
         unit = coalesce($9::text, pi.unit),
         note = $7,
         updated_by = $8,
         updated_at = now()
     FROM purchases p
     JOIN items i ON i.id = $3
     WHERE pi.purchase_id = $1
       AND p.id = pi.purchase_id
       AND p.family_id = $2
       AND p.status = 'open'
       AND pi.item_id = $3
     RETURNING pi.id, pi.purchase_id, pi.item_id, pi.bought,
               pi.quantity::text AS quantity, pi.price::text AS price,
               pi.unit_price::text AS unit_price, pi.unit AS purchase_unit, pi.note,
               pi.package_quantity::text AS package_quantity, pi.package_unit,
               i.product_name, i.brand, i.is_package,
               pi.updated_by, pi.updated_at`,
    [purchaseId, familyId, itemId, bought, quantity, price, note, updatedBy, unit || null]
  )
  return purchaseModel.fromItemRow(rows[0])
}

/**
 * Salva o carrinho em lote. Cada entrada já chega validada pelo model.
 * Retorna quantos itens foram atualizados e quais não pertencem à compra.
 */
async function updateBatch(purchaseId, familyId, entries, updatedBy, client = db) {
  let updated = 0
  const missing = []

  for (const entry of entries) {
    const { rowCount } = await client.query(
      `UPDATE purchase_items pi
       SET bought = $4,
           quantity = $5,
           price = $6,
           unit_price = $7,
           unit = $10,
           note = $8,
           updated_by = $9,
           updated_at = now()
       FROM purchases p
       WHERE pi.purchase_id = $1
         AND p.id = pi.purchase_id
         AND p.family_id = $2
         AND p.status = 'open'
         AND pi.item_id = $3`,
      [
        purchaseId,
        familyId,
        entry.itemId,
        entry.bought,
        entry.quantity,
        entry.price,
        entry.unitPrice,
        entry.note,
        updatedBy,
        entry.unit
      ]
    )

    if (rowCount === 0) missing.push(entry.itemId)
    else updated += rowCount
  }

  return { updated, missing }
}

/**
 * Coloca um item recém-criado no carrinho como “No carrinho”.
 * Se a linha já existir (sync), apenas atualiza os valores.
 */
async function addItem(
  { purchaseId, familyId, itemId, quantity, unit, unitPrice, price, note, updatedBy },
  client = db
) {
  const { rows } = await client.query(
    `INSERT INTO purchase_items
       (purchase_id, item_id, bought, quantity, unit, unit_price, price, note, updated_by,
        package_quantity, package_unit)
     SELECT p.id, i.id, TRUE, $3, $4, $5, $6, $7, $8,
            i.package_quantity, i.package_unit
     FROM purchases p
     JOIN items i ON i.id = $2 AND i.family_id = $9
     WHERE p.id = $1 AND p.family_id = $9 AND p.status = 'open'
     ON CONFLICT (purchase_id, item_id) DO UPDATE
       SET bought = TRUE,
           quantity = EXCLUDED.quantity,
           unit = EXCLUDED.unit,
           unit_price = EXCLUDED.unit_price,
           price = EXCLUDED.price,
           note = EXCLUDED.note,
           updated_by = EXCLUDED.updated_by,
           package_quantity = EXCLUDED.package_quantity,
           package_unit = EXCLUDED.package_unit,
           updated_at = now()
     RETURNING id, purchase_id, item_id, bought,
               quantity::text AS quantity, price::text AS price,
               unit_price::text AS unit_price, unit AS purchase_unit, note,
               package_quantity::text AS package_quantity, package_unit,
               updated_by, updated_at`,
    [purchaseId, itemId, quantity, unit, unitPrice, price, note, updatedBy, familyId]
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
  updateBatch,
  addItem,
  markBoughtItems
}
