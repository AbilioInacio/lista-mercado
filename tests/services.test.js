'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const db = require('../src/db/pool')
const authService = require('../src/services/auth.service')
const itemService = require('../src/services/item.service')
const purchaseService = require('../src/services/purchase.service')
const historyService = require('../src/services/history.service')
const priceService = require('../src/services/price.service')
const reportsRepo = require('../src/repositories/reports.repo')
const usersRepo = require('../src/repositories/users.repo')
const familiesRepo = require('../src/repositories/families.repo')
const { NotFoundError, UnauthorizedError, ValidationError } = require('../src/models/errors')

const PASSWORD = 'senha1234'
const DEMO_EMAIL = 'demo@lista.local'

const createdFamilyIds = []
let ana = null
let carlos = null
let anaEmail = null
let carlosEmail = null

async function snapshot() {
  const { rows } = await db.query(
    `SELECT (SELECT count(*) FROM users)::int AS users,
            (SELECT count(*) FROM families)::int AS families,
            (SELECT count(*) FROM items)::int AS items,
            (SELECT count(*) FROM purchases)::int AS purchases,
            (SELECT count(*) FROM purchase_items)::int AS purchase_items`
  )
  return rows[0]
}

async function register(name, prefix) {
  const email = `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@teste.local`
  const { user, family } = await authService.register({
    name,
    email,
    password: PASSWORD,
    passwordConfirm: PASSWORD
  })
  createdFamilyIds.push(family.id)
  return { user, family, email }
}

test('fluxos críticos de auth, itens, compra, histórico e preços', async (t) => {
  let before = null
  let demoBefore = null
  let purchase = null
  let itemA = null
  let itemB = null

  try {
    try {
      await db.ping()
    } catch (err) {
      throw new Error(`Banco indisponível em DATABASE_URL: ${err.message}`)
    }

    before = await snapshot()
    demoBefore = await usersRepo.findByEmail(DEMO_EMAIL)

    await t.test('registro e login', async () => {
      const anaReg = await register('Ana Teste', 'ana.serv')
      ana = anaReg.user
      anaEmail = anaReg.email
      assert.ok(ana.familyId)
      assert.equal(anaReg.family.name.startsWith('Família de'), true)

      const carlosReg = await register('Carlos Teste', 'carlos.serv')
      carlos = carlosReg.user
      carlosEmail = carlosReg.email
      assert.notEqual(ana.familyId, carlos.familyId)

      const logged = await authService.login({ email: anaEmail, password: PASSWORD })
      assert.equal(logged.id, ana.id)
      assert.equal(logged.familyId, ana.familyId)

      await assert.rejects(
        () => authService.login({ email: anaEmail, password: 'senha-errada' }),
        UnauthorizedError
      )
    })

    await t.test('itens e compra até finalizar', async () => {
      itemA = await itemService.createItem(ana, {
        name: 'Arroz Teste',
        categoryId: '',
        priority: '2',
        quantity: '2',
        unit: 'kg',
        notes: ''
      })
      itemB = await itemService.createItem(ana, {
        name: 'Feijão Teste',
        categoryId: '',
        priority: '2',
        quantity: '1',
        unit: 'kg',
        notes: ''
      })

      assert.equal(itemA.quantity, '2')
      assert.equal(itemA.status, 'pending')

      const started = await purchaseService.startPurchase(ana, {
        storeName: 'Mercado Teste',
        notes: ''
      })
      purchase = started

      const openContext = await purchaseService.getPurchase(ana, purchase.id)
      assert.equal(openContext.items.length, 2)

      await purchaseService.saveItemState(ana, purchase.id, itemA.id, {
        bought: 'true',
        quantity: '2',
        price: '10,00',
        note: ''
      })
      await purchaseService.saveItemState(ana, purchase.id, itemB.id, {
        bought: 'false',
        quantity: '1',
        price: '4,50',
        note: ''
      })

      const withPrices = await purchaseService.getPurchase(ana, purchase.id)
      assert.equal(withPrices.summary.totalSpentText, '10,00')
      assert.equal(withPrices.summary.boughtCount, 1)
      assert.equal(withPrices.summary.notBoughtCount, 1)

      await purchaseService.finishPurchase(ana, purchase.id)

      const bought = await itemService.getItem(ana, itemA.id)
      const pending = await itemService.getItem(ana, itemB.id)
      assert.equal(bought.status, 'bought')
      assert.equal(pending.status, 'pending')

      const second = await purchaseService.startPurchase(ana, {
        storeName: 'Feira Teste',
        notes: ''
      })
      const secondContext = await purchaseService.getPurchase(ana, second.id)
      assert.equal(secondContext.items.length, 1)
      assert.equal(secondContext.items[0].itemId, itemB.id)
      await purchaseService.cancelPurchase(ana, second.id)
    })

    await t.test('histórico e escopo por família', async () => {
      const finished = await reportsRepo.listFinished(ana.familyId)
      assert.equal(finished.length, 1)
      assert.equal(finished[0].totalSpentText, '10,00')

      const detail = await reportsRepo.findFinishedById(purchase.id, ana.familyId)
      assert.equal(detail.storeName, 'Mercado Teste')
      assert.equal(await reportsRepo.findFinishedById(purchase.id, carlos.familyId), null)

      const historyDetail = await historyService.getPurchase(ana, purchase.id)
      assert.equal(historyDetail.summary.totalSpentText, '10,00')
      assert.equal(historyDetail.items.length, 2)

      await assert.rejects(
        () => historyService.getPurchase(carlos, purchase.id),
        NotFoundError
      )
      await assert.rejects(
        () => historyService.getPurchase(ana, '00000000-0000-4000-8000-000000000000'),
        NotFoundError
      )
    })

    await t.test('histórico de preços pago e visto', async () => {
      const paid = await reportsRepo.listPricesByItem(itemA.id, ana.familyId)
      assert.equal(paid.length, 1)
      assert.equal(paid[0].bought, true)
      assert.equal(paid[0].unitPriceText, '5,00')

      const seen = await reportsRepo.listPricesByItem(itemB.id, ana.familyId)
      assert.equal(seen.length, 1)
      assert.equal(seen[0].bought, false)
      assert.equal(seen[0].unitPriceText, '4,50')

      const context = await priceService.getItemPrices(ana, itemA.id)
      assert.equal(context.summary.paidCount, 1)
      assert.equal(context.summary.seenCount, 0)
      assert.equal(context.sparkline.points.length, 1)

      await assert.rejects(() => priceService.getItemPrices(carlos, itemA.id), NotFoundError)
    })

    await t.test('reativação preserva histórico', async () => {
      const first = await itemService.reactivateItem(ana, itemA.id)
      assert.equal(first.changed, true)
      assert.equal(first.item.status, 'pending')

      const again = await itemService.reactivateItem(ana, itemA.id)
      assert.equal(again.changed, false)

      const board = await itemService.getBoard(ana, {})
      const inBoard = board.groups.some((group) =>
        group.items.some((item) => item.id === itemA.id)
      )
      assert.equal(inBoard, true)

      const prices = await reportsRepo.listPricesByItem(itemA.id, ana.familyId)
      assert.equal(prices.length, 1)
      const stillFinished = await reportsRepo.findFinishedById(purchase.id, ana.familyId)
      assert.equal(stillFinished.id, purchase.id)
    })

    await t.test('escopo de item e compra por família', async () => {
      await assert.rejects(() => itemService.getItem(carlos, itemA.id), NotFoundError)
      await assert.rejects(
        () => purchaseService.getPurchase(carlos, purchase.id),
        NotFoundError
      )
    })

    await t.test('carrinho em lote, preço unitário e total previsto', async () => {
      const empty = await purchaseService.getCart(ana, {})
      assert.equal(empty.purchase, null)

      const cart = await purchaseService.startCart(ana, { storeName: '', notes: '' })
      assert.equal(cart.storeName, 'Mercado')

      const context = await purchaseService.getCart(ana, {})
      assert.equal(context.purchase.id, cart.id)
      assert.equal(context.items.length, 2)
      assert.equal(context.summary.selectedCount, 0)
      assert.equal(context.summary.estimatedTotalText, '0,00')

      const body = {
        itemId: [itemA.id, itemB.id],
        [`bought_${itemA.id}`]: 'true',
        [`quantity_${itemA.id}`]: '2',
        [`unitPrice_${itemA.id}`]: '5,00',
        [`note_${itemA.id}`]: 'pacote',
        [`bought_${itemB.id}`]: 'false',
        [`quantity_${itemB.id}`]: '1',
        [`unitPrice_${itemB.id}`]: '4,50'
      }

      await assert.rejects(
        () => purchaseService.saveCart(carlos, cart.id, body),
        NotFoundError
      )

      const invalid = { ...body, [`unitPrice_${itemB.id}`]: 'abc' }
      await assert.rejects(
        () => purchaseService.saveCart(ana, cart.id, invalid),
        (err) => {
          assert.ok(err instanceof ValidationError)
          assert.ok(err.itemErrors[itemB.id].unitPrice)
          return true
        }
      )

      const saved = await purchaseService.saveCart(ana, cart.id, body)
      assert.equal(saved.savedCount, 2)
      assert.equal(saved.summary.selectedCount, 1)
      assert.equal(saved.summary.estimatedTotalText, '10,00')

      const filtered = await purchaseService.getCart(ana, { situation: 'bought' })
      assert.equal(filtered.items.length, 1)
      assert.equal(filtered.items[0].itemId, itemA.id)
      assert.equal(filtered.items[0].unitPriceText, '5,00')
      assert.equal(filtered.items[0].priceText, '10,00')
      assert.equal(filtered.items[0].lastUnitPriceText, '5,00')
      assert.equal(filtered.items[0].cartSituationLabel, 'No carrinho')

      const bySearch = await purchaseService.getCart(ana, { q: 'Feijão' })
      assert.equal(bySearch.items.length, 1)
      assert.equal(bySearch.items[0].itemId, itemB.id)

      const finished = await purchaseService.finishCart(ana, cart.id, body)
      assert.equal(finished.purchase.status, 'finished')
      assert.equal(finished.summary.selectedCount, 1)
      assert.equal(finished.summary.estimatedTotalText, '10,00')

      assert.equal((await itemService.getItem(ana, itemA.id)).status, 'bought')
      assert.equal((await itemService.getItem(ana, itemB.id)).status, 'pending')

      const detail = await historyService.getPurchase(ana, cart.id)
      const detailA = detail.items.find((item) => item.itemId === itemA.id)
      const detailB = detail.items.find((item) => item.itemId === itemB.id)
      assert.equal(detailA.priceText, '10,00')
      assert.equal(detailA.unitPriceText, '5,00')
      assert.equal(detailB.priceText, '4,50')
      assert.equal(detailB.unitPriceText, '4,50')

      const prices = await reportsRepo.listPricesByItem(itemA.id, ana.familyId)
      assert.equal(prices[0].unitPriceText, '5,00')
      assert.equal(prices[0].priceText, '10,00')

      const secondCart = await purchaseService.startCart(ana, {
        storeName: 'Feira',
        notes: ''
      })
      await purchaseService.saveCart(ana, secondCart.id, {
        itemId: itemB.id,
        [`bought_${itemB.id}`]: 'true',
        [`quantity_${itemB.id}`]: '1',
        [`unitPrice_${itemB.id}`]: '3,00'
      })
      await purchaseService.cancelCart(ana, secondCart.id)
      assert.equal((await itemService.getItem(ana, itemB.id)).status, 'pending')
      assert.equal((await purchaseService.getCart(ana, {})).purchase, null)
    })

    await t.test('carrinho rápido: novo item, atalho, unidade e ✓', async () => {
      const cart = await purchaseService.startCart(ana, {
        storeName: 'Mercado Rápido',
        notes: ''
      })

      const added = await purchaseService.addItemToCart(ana, cart.id, {
        name: 'Peito de frango',
        quantity: '2',
        unit: 'kg',
        priority: '2',
        price: '19,90'
      })

      assert.equal(added.item.name, 'Peito de frango')
      assert.equal(added.item.status, 'pending')
      assert.equal(added.line.cartSituationLabel, 'No carrinho')
      assert.equal(added.line.unit, 'kg')
      assert.equal(added.line.unitPriceText, '19,90')
      assert.equal(added.line.priceText, '39,80')

      // O item criado no carrinho também entra na lista da família.
      const listItem = await itemService.getItem(ana, added.item.id)
      assert.equal(listItem.quantityText, '2')
      assert.equal(listItem.unit, 'kg')

      // Atalho: só o nome, sem preço, entra como “No carrinho”.
      const quick = await purchaseService.addItemToCart(ana, cart.id, {
        name: 'Café',
        atalho: '1'
      })
      assert.equal(quick.item.quantityText, '1')
      assert.equal(quick.line.unit, 'un')
      assert.equal(quick.line.unitPriceText, null)

      // Troca de unidade na compra não altera o item da lista.
      await purchaseService.saveCart(ana, cart.id, {
        itemId: quick.item.id,
        [`bought_${quick.item.id}`]: 'true',
        [`quantity_${quick.item.id}`]: '3',
        [`unit_${quick.item.id}`]: 'pct',
        [`unitPrice_${quick.item.id}`]: '2,50'
      })

      const afterSave = await purchaseService.getCart(ana, {})
      const quickLine = afterSave.items.find((item) => item.itemId === quick.item.id)
      assert.equal(quickLine.unit, 'pct')
      assert.equal(quickLine.priceText, '7,50')
      assert.equal((await itemService.getItem(ana, quick.item.id)).unit, 'un')

      // ✓ marca o item e preserva os demais valores do lote.
      const marked = await purchaseService.markItemBought(ana, cart.id, added.item.id, {
        itemId: [added.item.id, quick.item.id],
        [`bought_${added.item.id}`]: '',
        [`quantity_${added.item.id}`]: '2',
        [`unit_${added.item.id}`]: 'kg',
        [`unitPrice_${added.item.id}`]: '19,90',
        [`bought_${quick.item.id}`]: 'true',
        [`quantity_${quick.item.id}`]: '3',
        [`unit_${quick.item.id}`]: 'pct',
        [`unitPrice_${quick.item.id}`]: '2,50'
      })
      assert.equal(marked.savedCount, 2)

      const afterMark = await purchaseService.getCart(ana, {})
      const markedLine = afterMark.items.find((item) => item.itemId === added.item.id)
      assert.equal(markedLine.cartSituationLabel, 'No carrinho')

      await purchaseService.cancelCart(ana, cart.id)
    })

    await t.test('preços vistos, mercados e embalagem (M12)', async () => {
      const cart = await purchaseService.startCart(ana, {
        storeName: 'Mercado M12',
        notes: ''
      })

      const added = await purchaseService.addItemToCart(ana, cart.id, {
        productName: 'Leite integral Teste M12',
        brand: 'Italac',
        isPackage: 'on',
        packageQuantity: '1',
        packageUnit: 'L',
        quantity: '2',
        unit: 'un',
        priority: '2',
        price: '4,99'
      })

      assert.equal(added.item.name, 'Leite integral Teste M12')
      assert.equal(added.item.productName, 'Leite integral Teste M12')
      assert.equal(added.item.brand, 'Italac')
      assert.equal(added.item.isPackage, true)
      assert.equal(added.item.packageText, '1 L')
      assert.equal(added.line.unit, 'un')
      assert.equal(added.line.priceText, '9,98')
      assert.equal(added.line.packageText, '1 L')

      const seen = await priceService.registerObservation(ana, added.item.id, {
        storeName: '  Mercado   M12 Teste ',
        kind: 'seen',
        unitPrice: '3,99',
        quantity: '1',
        unit: 'un',
        note: 'teste M12'
      })
      assert.equal(seen.observation.storeName, 'Mercado M12 Teste')
      assert.equal(seen.observation.packageText, '1 L')
      assert.equal(seen.observation.kind, 'seen')

      const context = await priceService.getItemPrices(ana, added.item.id)
      assert.equal(context.prices.length, 1)
      assert.equal(context.summary.seenCount, 1)
      assert.equal(context.prices[0].normalizedText, 'R$ 3,99/L')
      assert.equal(
        context.stores.some((store) => store.name === 'Mercado M12 Teste'),
        true
      )

      const store = context.stores.find((item) => item.name === 'Mercado M12 Teste')
      const paid = await priceService.registerObservation(ana, added.item.id, {
        storeId: store.id,
        storeName: '',
        kind: 'paid',
        unitPrice: '4,49',
        quantity: '1',
        unit: 'un'
      })
      assert.equal(paid.observation.storeName, 'Mercado M12 Teste')
      assert.equal(paid.observation.kind, 'paid')

      const history = await priceService.getItemPrices(ana, added.item.id)
      assert.equal(history.prices.length, 2)
      assert.equal(history.summary.seenCount, 1)
      assert.equal(history.summary.paidCount, 1)
      assert.equal(history.summary.bestStoreName, 'Mercado M12 Teste')
      assert.equal(history.storePrices[0].unitPriceText, '4,49')
      assert.equal(history.sparkline.points.length, 2)

      const suggestions = await reportsRepo.listProductSuggestions(
        ana.familyId,
        'Leite integral Teste M12',
        8
      )
      const suggestion = suggestions.find(
        (item) => item.productName === 'Leite integral Teste M12'
      )
      assert.ok(suggestion)
      assert.equal(suggestion.brand, 'Italac')
      assert.equal(suggestion.packageQuantityText, '1')
      assert.equal(suggestion.packageUnit, 'L')
      assert.equal(suggestion.lastUnitPriceText, '4,49')
      assert.equal(suggestion.lastStoreName, 'Mercado M12 Teste')

      await assert.rejects(
        () =>
          priceService.registerObservation(carlos, added.item.id, {
            storeName: 'Mercado Carlos',
            kind: 'seen',
            unitPrice: '1,00',
            quantity: '1',
            unit: 'un'
          }),
        NotFoundError
      )

      await purchaseService.cancelCart(ana, cart.id)
    })

    await t.test('comparação do produto por marca/mercado/embalagem (M13)', async () => {
      const productName = 'Leite Teste M13'

      const italac = await itemService.createItem(ana, {
        productName,
        brand: 'Italac',
        isPackage: 'on',
        packageQuantity: '1',
        packageUnit: 'L',
        quantity: '1',
        unit: 'un',
        priority: '2',
        categoryId: '',
        notes: ''
      })
      const ninho = await itemService.createItem(ana, {
        productName,
        brand: 'Ninho',
        isPackage: 'on',
        packageQuantity: '400',
        packageUnit: 'g',
        quantity: '1',
        unit: 'un',
        priority: '2',
        categoryId: '',
        notes: ''
      })
      const solto = await itemService.createItem(ana, {
        productName,
        brand: 'Italac',
        quantity: '1',
        unit: 'L',
        priority: '2',
        categoryId: '',
        notes: ''
      })

      await priceService.registerObservation(ana, italac.id, {
        storeName: 'Mercado M13 A',
        kind: 'paid',
        unitPrice: '4,20',
        quantity: '1',
        unit: 'un'
      })
      await priceService.registerObservation(ana, ninho.id, {
        storeName: 'Mercado M13 B',
        kind: 'seen',
        unitPrice: '5,49',
        quantity: '1',
        unit: 'un'
      })
      await priceService.registerObservation(ana, solto.id, {
        storeName: 'Mercado M13 A',
        kind: 'paid',
        unitPrice: '4,50',
        quantity: '1',
        unit: 'L'
      })

      const base = await priceService.getItemPrices(ana, italac.id)
      assert.equal(base.variantSections, undefined)

      const all = await priceService.getItemPrices(ana, italac.id, {})
      assert.equal(all.variantCount, 3)
      assert.equal(all.hasMultipleBases, true)
      assert.deepEqual(
        all.variantSections.map((section) => section.key),
        ['mass', 'volume']
      )
      assert.equal(all.variantSections[0].best.itemId, ninho.id)
      assert.equal(all.variantSections[0].best.normalizedText, 'R$ 13,73/kg')
      assert.equal(all.variantSections[1].best.itemId, italac.id)
      assert.equal(all.variantSections[1].best.normalizedText, 'R$ 4,20/L')
      assert.deepEqual(all.variantBrands, ['Italac', 'Ninho'])
      assert.ok(all.variantStores.some((store) => store.name === 'Mercado M13 A'))
      assert.equal(all.variantFilters.order, 'preco')

      const byBrand = await priceService.getItemPrices(ana, italac.id, {
        marca: 'Ninho'
      })
      assert.equal(byBrand.variantCount, 1)
      assert.deepEqual(
        byBrand.variantSections.map((section) => section.key),
        ['mass']
      )

      const byStore = await priceService.getItemPrices(ana, italac.id, {
        mercado: 'Mercado M13 A'
      })
      assert.equal(byStore.variantCount, 2)
      assert.deepEqual(
        byStore.variantSections.map((section) => section.key),
        ['volume']
      )

      const byType = await priceService.getItemPrices(ana, italac.id, {
        tipo: 'seen'
      })
      assert.equal(byType.variantCount, 1)
      assert.equal(byType.variantSections[0].best.itemId, ninho.id)

      const paidRecent = await priceService.getItemPrices(ana, italac.id, {
        tipo: 'paid',
        ordem: 'recente'
      })
      assert.equal(paidRecent.variantCount, 2)
      assert.equal(paidRecent.variantFilters.order, 'recente')

      const invalid = await priceService.getItemPrices(ana, italac.id, {
        tipo: 'x',
        periodo: '999',
        ordem: 'x'
      })
      assert.equal(invalid.variantCount, 3)
      assert.equal(invalid.variantFilters.type, null)
      assert.equal(invalid.variantFilters.period, null)
      assert.equal(invalid.variantFilters.order, 'preco')

      await assert.rejects(
        () => priceService.getItemPrices(carlos, italac.id, {}),
        NotFoundError
      )
    })

    await t.test('histórico por loja e escopo de preços', async () => {
      const context = await priceService.getItemPrices(ana, itemA.id)
      assert.equal(context.item.id, itemA.id)
      assert.equal(context.summary.lastPaidText, '5,00')
      assert.ok(context.storePrices.length >= 2)
      assert.equal(context.storePrices[0].unitPriceText, '5,00')
      assert.equal(context.summary.bestStoreName, context.storePrices[0].storeName)
      assert.equal(context.summary.storeCount, context.storePrices.length)

      await assert.rejects(
        () => priceService.getItemPrices(carlos, itemA.id),
        NotFoundError
      )
      await assert.rejects(
        () => priceService.getItemPrices(ana, 'nao-e-uuid'),
        NotFoundError
      )
    })
  } finally {
    for (const familyId of createdFamilyIds) {
      await usersRepo.removeByFamily(familyId).catch(() => {})
      await familiesRepo.remove(familyId).catch(() => {})
    }

    if (anaEmail) {
      assert.equal(await usersRepo.findByEmail(anaEmail), null, 'usuário de teste removido')
    }
    if (carlosEmail) {
      assert.equal(await usersRepo.findByEmail(carlosEmail), null, 'usuário de teste removido')
    }
    if (demoBefore) {
      assert.ok(await usersRepo.findByEmail(DEMO_EMAIL), 'família demo preservada')
    }
    if (before) {
      assert.deepEqual(await snapshot(), before, 'contadores voltaram ao estado inicial')
    }

    await db.close()
  }
})
