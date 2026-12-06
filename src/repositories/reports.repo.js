'use strict'

const db = require('../db/pool')
const reportModel = require('../models/report.model')
const purchaseModel = require('../models/purchase.model')
const priceModel = require('../models/price.model')

/**
 * Compras finalizadas da família, com contagens e total gasto.
 * O total soma apenas os itens comprados (`bought = true`).
 */
async function listFinished(familyId, client = db) {
  const { rows } = await client.query(
    `SELECT p.id,
            p.store_name,
            p.started_at,
            p.finished_at,
            u.name AS started_by_name,
            count(pi.id)::int AS total_items,
            count(pi.id) FILTER (WHERE pi.bought IS TRUE)::int AS bought_count,
            count(pi.id) FILTER (WHERE pi.bought IS FALSE)::int AS not_bought_count,
            count(pi.id) FILTER (WHERE pi.bought IS NULL)::int AS unmarked_count,
            coalesce(sum(pi.price) FILTER (WHERE pi.bought IS TRUE), 0)::text AS total_spent
     FROM purchases p
     LEFT JOIN purchase_items pi ON pi.purchase_id = p.id
     LEFT JOIN users u ON u.id = p.started_by
     WHERE p.family_id = $1
       AND p.status = 'finished'
     GROUP BY p.id, u.name
     ORDER BY p.finished_at DESC NULLS LAST, p.started_at DESC`,
    [familyId]
  )
  return rows.map((row) => reportModel.fromHistoryRow(row))
}

/**
 * Compra finalizada da família. Compra aberta, inexistente ou de outra
 * família devolve `null` — o service transforma isso em 404.
 */
async function findFinishedById(id, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT p.id, p.family_id, p.store_name, p.status, p.started_by,
            p.started_at, p.finished_at, p.notes,
            u.name AS started_by_name
     FROM purchases p
     LEFT JOIN users u ON u.id = p.started_by
     WHERE p.id = $1
       AND p.family_id = $2
       AND p.status = 'finished'`,
    [id, familyId]
  )
  return purchaseModel.fromRow(rows[0])
}

/**
 * Preços registrados para um item, mais recentes primeiro.
 * A view `item_prices` só expõe compras finalizadas com preço preenchido.
 */
async function listPricesByItem(itemId, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT ip.item_id, ip.purchase_id, ip.family_id, ip.store_name,
            ip.finished_at, ip.price::text AS price, ip.bought,
            ip.quantity::text AS quantity, ip.unit_price::text AS unit_price
     FROM item_prices ip
     WHERE ip.item_id = $1
       AND ip.family_id = $2
     ORDER BY ip.finished_at DESC, ip.purchase_id`,
    [itemId, familyId]
  )
  return rows.map((row) => priceModel.fromPriceRow(row))
}

/**
 * Melhor preço unitário por loja para um item, considerando só preços pagos
 * em compras finalizadas. O resultado vem do menor para o maior.
 */
async function listBestPricesByStore(itemId, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT best.store_name, best.unit_price::text AS unit_price, best.finished_at
     FROM (
       SELECT DISTINCT ON (ip.store_name)
              ip.store_name, ip.unit_price, ip.finished_at
       FROM item_prices ip
       WHERE ip.item_id = $1
         AND ip.family_id = $2
         AND ip.bought IS TRUE
       ORDER BY ip.store_name, ip.unit_price ASC, ip.finished_at DESC
     ) best
     ORDER BY best.unit_price ASC, lower(best.store_name)`,
    [itemId, familyId]
  )
  return rows.map((row) => priceModel.fromStorePriceRow(row))
}

module.exports = {
  listFinished,
  findFinishedById,
  listPricesByItem,
  listBestPricesByStore
}
