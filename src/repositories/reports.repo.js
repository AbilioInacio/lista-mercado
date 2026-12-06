'use strict'

const db = require('../db/pool')
const reportModel = require('../models/report.model')
const itemModel = require('../models/item.model')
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
 * Histórico unificado do item: compras finalizadas + observações manuais,
 * mais recentes primeiro.
 */
async function listPricesByItem(itemId, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT h.source, h.item_id, h.purchase_id, h.observation_id, h.family_id,
            h.store_id, h.store_name, h.finished_at,
            h.price::text AS price, h.bought,
            h.quantity::text AS quantity, h.unit,
            h.unit_price::text AS unit_price,
            h.package_quantity::text AS package_quantity, h.package_unit,
            h.recorded_by
     FROM item_price_history h
     WHERE h.item_id = $1
       AND h.family_id = $2
     ORDER BY h.finished_at DESC, h.source, h.purchase_id, h.observation_id`,
    [itemId, familyId]
  )
  return rows.map((row) => priceModel.fromPriceRow(row))
}

/**
 * Melhor preço unitário por loja para um item, considerando só preços pagos.
 * O resultado vem do menor para o maior.
 */
async function listBestPricesByStore(itemId, familyId, client = db) {
  const { rows } = await client.query(
    `SELECT best.store_name, best.store_id, best.unit_price::text AS unit_price,
            best.finished_at, best.unit, best.source
     FROM (
       SELECT DISTINCT ON (h.store_name)
              h.store_name, h.store_id, h.unit_price, h.finished_at, h.unit, h.source
       FROM item_price_history h
       WHERE h.item_id = $1
         AND h.family_id = $2
         AND h.bought IS TRUE
         AND h.unit_price IS NOT NULL
       ORDER BY h.store_name, h.unit_price ASC, h.finished_at DESC
     ) best
     ORDER BY best.unit_price ASC, lower(best.store_name)`,
    [itemId, familyId]
  )
  return rows.map((row) => priceModel.fromStorePriceRow(row))
}

/**
 * Sugestões de produto por nome-base, com no máximo 8 itens. Uma linha por
 * `product_name` (caixa/espaços não diferenciam) e o último preço conhecido
 * da variante mais recente.
 */
async function listProductSuggestions(familyId, query = '', limit = 8, client = db) {
  const search = String(query || '').trim()
  const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 8)

  const { rows } = await client.query(
    `WITH matches AS (
       SELECT i.id, i.family_id, i.name, i.product_name, i.brand, i.is_package,
              i.package_quantity, i.package_unit, i.unit, i.created_at, i.updated_at,
              lower(btrim(i.product_name)) AS product_key
       FROM items i
       WHERE i.family_id = $1
         AND (
           $2 = ''
           OR i.product_name ILIKE '%' || $2 || '%'
           OR i.name ILIKE '%' || $2 || '%'
           OR coalesce(i.brand, '') ILIKE '%' || $2 || '%'
         )
     ),
     picked AS (
       SELECT DISTINCT ON (product_key) *
       FROM matches
       ORDER BY product_key, updated_at DESC, created_at DESC
     )
     SELECT p.id, p.name, p.product_name, p.brand, p.is_package,
            p.package_quantity::text AS package_quantity, p.package_unit, p.unit,
            last.store_name AS last_store_name,
            last.unit_price::text AS last_unit_price,
            last.finished_at AS last_finished_at,
            last.source AS last_source
     FROM picked p
     LEFT JOIN LATERAL (
       SELECT h.store_name, h.unit_price, h.finished_at, h.source
       FROM item_price_history h
       WHERE h.item_id = p.id
         AND h.family_id = p.family_id
       ORDER BY h.finished_at DESC, h.source
       LIMIT 1
     ) last ON true
     ORDER BY lower(btrim(p.product_name)), p.updated_at DESC
     LIMIT $3`,
    [familyId, search, safeLimit]
  )

  return rows.map((row) => {
    const packageQuantity =
      row.package_quantity === null || row.package_quantity === undefined
        ? null
        : itemModel.canonicalQuantity(row.package_quantity)

    return {
      id: row.id,
      name: row.product_name || row.name,
      productName: row.product_name || row.name,
      brand: row.brand || null,
      isPackage: Boolean(row.is_package),
      packageQuantity,
      packageQuantityText:
        packageQuantity === null ? null : itemModel.formatQuantity(packageQuantity),
      packageUnit: row.package_unit || null,
      unit: row.unit,
      lastStoreName: row.last_store_name || null,
      lastUnitPrice: row.last_unit_price || null,
      lastUnitPriceText: purchaseModel.formatPrice(row.last_unit_price),
      lastFinishedAtText: purchaseModel.formatDateTime(row.last_finished_at),
      lastSource: row.last_source || null
    }
  })
}

module.exports = {
  listFinished,
  findFinishedById,
  listPricesByItem,
  listBestPricesByStore,
  listProductSuggestions
}
