'use strict'

const purchaseModel = require('./purchase.model')

/**
 * Modelo de leitura para as telas de histórico (M4).
 * Não tem regra de escrita: só converte linhas agregadas em dados de exibição.
 */
function fromHistoryRow(row) {
  if (!row) return null

  return {
    id: row.id,
    storeName: row.store_name,
    startedByName: row.started_by_name || null,
    startedAtText: purchaseModel.formatDateTime(row.started_at),
    finishedAtText: purchaseModel.formatDateTime(row.finished_at),
    totalItems: Number(row.total_items),
    boughtCount: Number(row.bought_count),
    notBoughtCount: Number(row.not_bought_count),
    unmarkedCount: Number(row.unmarked_count),
    totalSpent:
      row.total_spent === null || row.total_spent === undefined
        ? '0'
        : String(row.total_spent),
    totalSpentText: purchaseModel.formatPrice(row.total_spent) || '0,00'
  }
}

module.exports = { fromHistoryRow }
