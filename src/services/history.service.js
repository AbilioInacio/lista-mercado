'use strict'

const reportsRepo = require('../repositories/reports.repo')
const purchaseItemsRepo = require('../repositories/purchase-items.repo')
const { NotFoundError } = require('../models/errors')
const { isUuid } = require('../models/constants')

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

/**
 * Agrupa os itens do checklist por categoria, mantendo a ordem já
 * ordenada pelo repositório (posição da categoria, prioridade e nome).
 */
function groupByCategory(items) {
  const groups = []
  const index = new Map()

  for (const item of items) {
    const key = item.categoryId || 'sem-categoria'
    let group = index.get(key)

    if (!group) {
      group = {
        key,
        categoryId: item.categoryId,
        name: item.categoryName || 'Sem categoria',
        items: []
      }
      index.set(key, group)
      groups.push(group)
    }

    group.items.push(item)
  }

  return groups
}

async function listPurchases(user) {
  return reportsRepo.listFinished(familyIdOf(user))
}

/**
 * Detalhe de uma compra finalizada da família.
 * Só compras `finished` abrem: aberta, inexistente ou de outra família → 404.
 */
async function getPurchase(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Compra não encontrada.')

  const purchase = await reportsRepo.findFinishedById(id, familyId)
  if (!purchase) throw new NotFoundError('Compra não encontrada.')

  const [items, summary] = await Promise.all([
    purchaseItemsRepo.listByPurchase(purchase.id, familyId),
    purchaseItemsRepo.summary(purchase.id)
  ])

  return {
    purchase,
    items,
    groups: groupByCategory(items),
    summary
  }
}

module.exports = { listPurchases, getPurchase }
