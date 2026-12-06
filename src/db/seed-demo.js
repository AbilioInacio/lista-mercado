'use strict'

/**
 * Seed de demonstração para desenvolvimento.
 *
 * Cria uma família isolada (`demo@lista.local` / `demo1234`) com itens,
 * duas compras finalizadas e uma compra aberta. Nunca roda em produção.
 *
 * Uso:
 *   npm run db:seed:demo
 *   npm run db:seed:demo -- --reset
 */

const env = require('../config/env')
const { pool } = require('./pool')
const authService = require('../services/auth.service')
const itemService = require('../services/item.service')
const purchaseService = require('../services/purchase.service')
const usersRepo = require('../repositories/users.repo')
const familiesRepo = require('../repositories/families.repo')
const categoriesRepo = require('../repositories/categories.repo')
const itemsRepo = require('../repositories/items.repo')

const DEMO_EMAIL = 'demo@lista.local'
const DEMO_PASSWORD = 'demo1234'
const DEMO_USER_NAME = 'Ana Demo'
const DEMO_FAMILY_NAME = 'Família Demo'

const ITEMS = [
  {
    name: 'Arroz',
    category: 'Mercearia',
    priority: 2,
    quantity: '2',
    unit: 'kg',
    notes: 'Prefiro o tipo 1'
  },
  { name: 'Feijão', category: 'Mercearia', priority: 2, quantity: '1', unit: 'kg', notes: null },
  {
    name: 'Leite',
    category: 'Frios e Laticínios',
    priority: 2,
    quantity: '2',
    unit: 'L',
    notes: null
  },
  { name: 'Café', category: 'Mercearia', priority: 2, quantity: '1', unit: 'un', notes: null },
  { name: 'Banana', category: 'Hortifruti', priority: 2, quantity: '1', unit: 'kg', notes: null },
  {
    name: 'Frango',
    category: 'Açougue e Peixaria',
    priority: 1,
    quantity: '1',
    unit: 'kg',
    notes: 'Para o almoço de domingo'
  },
  {
    name: 'Sabão em pó',
    category: 'Limpeza',
    priority: 2,
    quantity: '1',
    unit: 'un',
    notes: null
  },
  {
    name: 'Pão de forma',
    category: 'Padaria',
    priority: 2,
    quantity: '1',
    unit: 'un',
    notes: null
  }
]

const EXTRA_ITEMS = [
  {
    name: 'Ovos',
    category: 'Frios e Laticínios',
    priority: 2,
    quantity: '12',
    unit: 'un',
    notes: null
  },
  { name: 'Tomate', category: 'Hortifruti', priority: 2, quantity: '1', unit: 'kg', notes: null },
  {
    name: 'Detergente',
    category: 'Limpeza',
    priority: 3,
    quantity: '1',
    unit: 'un',
    notes: null
  }
]

async function categoryMap(familyId) {
  const categories = await categoriesRepo.listByFamily(familyId)
  const map = new Map()
  for (const category of categories) {
    map.set(category.name.toLowerCase(), category.id)
  }
  return map
}

async function createItems(user, list, map) {
  const created = new Map()

  for (const entry of list) {
    const categoryId = map.get(entry.category.toLowerCase()) || null
    const item = await itemService.createItem(user, {
      name: entry.name,
      categoryId,
      priority: String(entry.priority),
      quantity: entry.quantity,
      unit: entry.unit,
      notes: entry.notes || ''
    })
    created.set(entry.name, item)
  }

  return created
}

async function mark(purchase, item, { bought, quantity = '1', price = '', note = '' }) {
  await purchaseService.saveItemState({ id: purchase.userId, familyId: purchase.familyId }, purchase.id, item.id, {
    bought,
    quantity,
    price,
    note
  })
}

async function seed(user, family) {
  const context = { userId: user.id, familyId: family.id }
  const map = await categoryMap(family.id)

  const firstBatch = await createItems(user, ITEMS, map)

  // Compra 1 — finalizada, com pagos e um visto
  let purchase = await purchaseService.startPurchase(user, {
    storeName: 'Mercado do Bairro',
    notes: 'Compra da semana'
  })
  const first = { ...context, id: purchase.id }
  await mark(first, firstBatch.get('Arroz'), { bought: 'true', quantity: '2', price: '11,90' })
  await mark(first, firstBatch.get('Feijão'), { bought: 'true', quantity: '1', price: '8,50' })
  await mark(first, firstBatch.get('Leite'), { bought: 'true', quantity: '2', price: '9,80' })
  await mark(first, firstBatch.get('Banana'), { bought: 'true', quantity: '1', price: '7,20' })
  await mark(first, firstBatch.get('Café'), { bought: 'false', quantity: '1', price: '16,90' })
  await mark(first, firstBatch.get('Frango'), { bought: 'false', quantity: '1', price: '21,90' })
  await purchaseService.finishPurchase(user, purchase.id)

  // Reativa dois itens para gerar uma segunda cotação e o sparkline
  await itemsRepo.reactivate(firstBatch.get('Arroz').id, family.id)
  await itemsRepo.reactivate(firstBatch.get('Leite').id, family.id)

  // Compra 2 — finalizada, com pago e visto
  purchase = await purchaseService.startPurchase(user, {
    storeName: 'Feira da Semana',
    notes: null
  })
  const second = { ...context, id: purchase.id }
  await mark(second, firstBatch.get('Arroz'), { bought: 'true', quantity: '2', price: '13,90' })
  await mark(second, firstBatch.get('Leite'), { bought: 'true', quantity: '2', price: '10,40' })
  await mark(second, firstBatch.get('Café'), { bought: 'true', quantity: '1', price: '15,50' })
  await mark(second, firstBatch.get('Frango'), { bought: 'true', quantity: '1', price: '22,40' })
  await mark(second, firstBatch.get('Pão de forma'), { bought: 'true', quantity: '1', price: '8,90' })
  await mark(second, firstBatch.get('Sabão em pó'), { bought: 'false', quantity: '1', price: '12,90' })
  await purchaseService.finishPurchase(user, purchase.id)

  // Itens novos e compra 3 — aberta, parcialmente marcada
  const secondBatch = await createItems(user, EXTRA_ITEMS, map)

  purchase = await purchaseService.startPurchase(user, {
    storeName: 'Mercado Central',
    notes: 'Faltou o detergente'
  })
  const third = { ...context, id: purchase.id }
  await mark(third, firstBatch.get('Sabão em pó'), {
    bought: 'true',
    quantity: '1',
    price: '13,50'
  })
  await mark(third, secondBatch.get('Tomate'), { bought: 'true', quantity: '1', price: '6,80' })
  await mark(third, secondBatch.get('Ovos'), { bought: 'false', quantity: '12', price: '14,20' })

  return { purchases: 3, items: await familiesRepo.countItems(family.id) }
}

async function removeDemo(familyId) {
  await usersRepo.removeByFamily(familyId)
  await familiesRepo.remove(familyId)
}

async function main() {
  if (env.isProduction) {
    throw new Error('O seed de demonstração não roda com NODE_ENV=production.')
  }

  const reset = process.argv.includes('--reset')
  const existing = await usersRepo.findByEmail(DEMO_EMAIL)

  if (existing && !reset) {
    console.log(`Seed já aplicado: ${DEMO_EMAIL} (família ${existing.familyId}).`)
    console.log('Use --reset para recriar a demonstração.')
    return
  }

  if (existing && reset) {
    await removeDemo(existing.familyId)
    console.log('Demonstração anterior removida.')
  }

  const { user, family } = await authService.register({
    name: DEMO_USER_NAME,
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    passwordConfirm: DEMO_PASSWORD
  })

  await familiesRepo.updateName(family.id, DEMO_FAMILY_NAME)

  await seed(user, family)

  console.log('Demonstração criada com sucesso.')
  console.log(`  E-mail: ${DEMO_EMAIL}`)
  console.log(`  Senha:  ${DEMO_PASSWORD}`)
  console.log(`  Família: ${DEMO_FAMILY_NAME}`)
  console.log('  Itens, 2 compras finalizadas e 1 compra aberta.')
}

main()
  .catch((err) => {
    console.error('[seed-demo]', err.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
