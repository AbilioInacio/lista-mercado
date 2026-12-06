'use strict'

const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const purchaseModel = require('../src/models/purchase.model')
const itemModel = require('../src/models/item.model')
const priceModel = require('../src/models/price.model')
const storeModel = require('../src/models/store.model')
const observationModel = require('../src/models/price-observation.model')
const { buildSparkline } = require('../src/services/price.service')
const db = require('../src/db/pool')

function pricePoint(unitCents, bought, unitPriceText) {
  return {
    unitCents,
    bought,
    unitPriceText,
    finishedAtText: '01/01/2026 10:00',
    storeName: 'Mercado Teste'
  }
}

test('parsePrice aceita pt-BR e devolve a forma canônica', () => {
  assert.equal(purchaseModel.parsePrice('12,50'), '12.50')
  assert.equal(purchaseModel.parsePrice('1.234,56'), '1234.56')
  assert.equal(purchaseModel.parsePrice('R$ 9,90'), '9.90')
  assert.equal(purchaseModel.parsePrice('0,5'), '0.50')
  assert.equal(purchaseModel.parsePrice(''), null)
  assert.equal(purchaseModel.parsePrice('abc'), null)
  assert.equal(purchaseModel.parsePrice('12.345'), null)
})

test('formatPrice devolve vírgula e duas casas', () => {
  assert.equal(purchaseModel.formatPrice('1234.5'), '1234,50')
  assert.equal(purchaseModel.formatPrice('0.05'), '0,05')
  assert.equal(purchaseModel.formatPrice(null), null)
})

test('parseBought entende os valores do formulário', () => {
  assert.equal(purchaseModel.parseBought('true'), true)
  assert.equal(purchaseModel.parseBought('false'), false)
  assert.equal(purchaseModel.parseBought(''), null)
  assert.equal(purchaseModel.parseBought('talvez'), undefined)
})

test('quantidade é normalizada como string decimal', () => {
  assert.equal(itemModel.parseQuantity('2'), '2')
  assert.equal(itemModel.parseQuantity('2,5'), '2.5')
  assert.equal(itemModel.parseQuantity('1.234'), '1.234')
  assert.equal(itemModel.parseQuantity('0'), null)
  assert.equal(itemModel.parseQuantity(''), null)
  assert.equal(itemModel.parseQuantity('abc'), null)
  assert.equal(itemModel.canonicalQuantity('2.500'), '2.5')
  assert.equal(itemModel.formatQuantity('2.500'), '2,5')
})

test('preço unitário e total da linha são calculados em centavos', () => {
  assert.equal(purchaseModel.moneyToCents('5.00'), 500)
  assert.equal(purchaseModel.moneyToCents('0.05'), 5)
  assert.equal(purchaseModel.moneyToCents(''), null)
  assert.equal(purchaseModel.centsToDecimal(1234), '12.34')
  assert.equal(purchaseModel.centsToDecimal(5), '0.05')
  assert.equal(purchaseModel.centsToDecimal(null), null)

  assert.equal(purchaseModel.quantityToMilli('2'), 2000)
  assert.equal(purchaseModel.quantityToMilli('2,5'), 2500)
  assert.equal(purchaseModel.quantityToMilli('0,001'), 1)
  assert.equal(purchaseModel.quantityToMilli('abc'), null)

  assert.equal(purchaseModel.lineTotalCents('5.00', '2.5'), 1250)
  assert.equal(purchaseModel.lineTotalCents('3.33', '3'), 999)
  assert.equal(purchaseModel.lineTotalCents('10.05', '1.5'), 1508)
  assert.equal(purchaseModel.lineTotalCents(null, '2'), null)
})

test('validateCartEntry valida item do carrinho e monta price do total', () => {
  const entry = purchaseModel.validateCartEntry({
    bought: 'true',
    quantity: '2,5',
    unitPrice: 'R$ 5,00',
    note: '  marca boa  '
  })

  assert.equal(entry.bought, true)
  assert.equal(entry.quantity, '2.5')
  assert.equal(entry.unitPrice, '5.00')
  assert.equal(entry.unitPriceCents, 500)
  assert.equal(entry.lineTotalCents, 1250)
  assert.equal(entry.price, '12.50')
  assert.equal(entry.note, 'marca boa')

  assert.throws(
    () =>
      purchaseModel.validateCartEntry({
        bought: 'talvez',
        quantity: '0',
        unitPrice: 'abc',
        note: ''
      }),
    (err) => {
      assert.ok(err.fieldErrors.bought)
      assert.ok(err.fieldErrors.quantity)
      assert.ok(err.fieldErrors.unitPrice)
      return true
    }
  )

  const noPrice = purchaseModel.validateCartEntry({ bought: '', quantity: '1', unitPrice: '' })
  assert.equal(noPrice.bought, null)
  assert.equal(noPrice.price, null)
})

test('entriesFromCartBody lê campos em lote e ignora ids repetidos', () => {
  const idA = '00000000-0000-4000-8000-000000000001'
  const idB = '00000000-0000-4000-8000-000000000002'
  const body = {
    itemId: [idA, idB, idA, 'invalido'],
    [`bought_${idA}`]: 'true',
    [`quantity_${idA}`]: '2',
    [`unit_${idA}`]: 'kg',
    [`unitPrice_${idA}`]: '5,00',
    [`note_${idA}`]: 'obs',
    [`bought_${idB}`]: 'false',
    [`quantity_${idB}`]: '1',
    [`unit_${idB}`]: 'un',
    [`unitPrice_${idB}`]: ''
  }

  const entries = purchaseModel.entriesFromCartBody(body)
  assert.equal(entries.length, 2)
  assert.deepEqual(entries[0], {
    itemId: idA,
    bought: 'true',
    quantity: '2',
    unit: 'kg',
    unitPrice: '5,00',
    note: 'obs'
  })
  assert.equal(entries[1].itemId, idB)

  const values = purchaseModel.cartValuesFromBody(body)
  assert.equal(values[idA].unitPrice, '5,00')
  assert.equal(values[idA].unit, 'kg')
  assert.equal(values[idB].bought, 'false')

  const single = purchaseModel.entriesFromCartBody({
    itemId: idA,
    [`bought_${idA}`]: 'true',
    [`quantity_${idA}`]: '1'
  })
  assert.equal(single.length, 1)
})

test('validateCartEntry guarda a unidade e recusa unidade inválida', () => {
  const entry = purchaseModel.validateCartEntry({
    bought: 'true',
    quantity: '2',
    unit: 'kg',
    unitPrice: '5,00'
  })

  assert.equal(entry.unit, 'kg')
  assert.equal(entry.price, '10.00')

  const fallback = purchaseModel.validateCartEntry({ bought: 'true', quantity: '1' })
  assert.equal(fallback.unit, 'un')

  assert.throws(
    () =>
      purchaseModel.validateCartEntry({
        bought: 'true',
        quantity: '1',
        unit: 'tonelada'
      }),
    (err) => {
      assert.ok(err.fieldErrors.unit)
      return true
    }
  )
})

test('validateQuickItem exige só o nome e preenche os defaults', () => {
  const quick = itemModel.validateQuickItem({ name: '  Peito de frango  ' })
  assert.deepEqual(quick, {
    name: 'Peito de frango',
    productName: 'Peito de frango',
    brand: null,
    isPackage: false,
    packageQuantity: null,
    packageUnit: null,
    categoryId: null,
    priority: 2,
    quantity: '1',
    unit: 'un',
    notes: null
  })

  const withValues = itemModel.validateQuickItem({
    name: 'Arroz',
    quantity: '2',
    unit: 'kg',
    priority: 'alta'
  })
  assert.equal(withValues.quantity, '2')
  assert.equal(withValues.unit, 'kg')
  assert.equal(withValues.priority, 1)

  assert.throws(() => itemModel.validateQuickItem({ name: '' }), (err) => {
    assert.ok(err.fieldErrors.name)
    return true
  })
})

test('validateItem aceita produto (nome-base), marca e embalagem', () => {
  const item = itemModel.validateItem({
    name: 'Leite integral Italac 1 L',
    productName: 'Leite',
    brand: 'Italac',
    isPackage: 'on',
    packageQuantity: '1',
    packageUnit: 'L',
    categoryId: '',
    priority: '2',
    quantity: '2',
    unit: 'un',
    notes: ''
  })

  assert.equal(item.name, 'Leite')
  assert.equal(item.productName, 'Leite')
  assert.equal(item.brand, 'Italac')
  assert.equal(item.isPackage, true)
  assert.equal(item.packageQuantity, '1')
  assert.equal(item.packageUnit, 'L')

  const noBase = itemModel.validateItem({
    name: 'Arroz',
    categoryId: '',
    priority: '2',
    quantity: '1',
    unit: 'un',
    notes: ''
  })
  assert.equal(noBase.name, 'Arroz')
  assert.equal(noBase.productName, 'Arroz')
  assert.equal(noBase.isPackage, false)
  assert.equal(noBase.packageQuantity, null)
  assert.equal(noBase.packageUnit, null)

  const onlyProduct = itemModel.validateItem({
    productName: 'Leite integral',
    brand: 'Italac',
    isPackage: 'on',
    packageQuantity: '1',
    packageUnit: 'L',
    priority: '2',
    quantity: '2',
    unit: 'un'
  })
  assert.equal(onlyProduct.name, 'Leite integral')
  assert.equal(onlyProduct.productName, 'Leite integral')
  assert.equal(onlyProduct.brand, 'Italac')
  assert.equal(onlyProduct.packageQuantity, '1')
  assert.equal(onlyProduct.packageUnit, 'L')

  assert.throws(
    () =>
      itemModel.validateItem({
        name: 'Café',
        isPackage: 'on',
        categoryId: '',
        priority: '2',
        quantity: '1',
        unit: 'un'
      }),
    (err) => {
      assert.ok(err.fieldErrors.packageQuantity)
      assert.ok(err.fieldErrors.packageUnit)
      return true
    }
  )
})

test('item.fromRow expõe embalagem e texto do conteúdo', () => {
  const item = itemModel.fromRow({
    id: '00000000-0000-4000-8000-000000000001',
    family_id: '00000000-0000-4000-8000-000000000002',
    name: 'Leite integral Italac 1 L',
    product_name: 'Leite',
    brand: 'Italac',
    is_package: true,
    package_quantity: '1.000',
    package_unit: 'L',
    priority: 2,
    quantity: '2.000',
    unit: 'un',
    status: 'pending'
  })

  assert.equal(item.name, 'Leite')
  assert.equal(item.productName, 'Leite')
  assert.equal(item.brand, 'Italac')
  assert.equal(item.packageQuantity, '1')
  assert.equal(item.packageQuantityText, '1')
  assert.equal(item.packageText, '1 L')
})

test('store.model normaliza caixa/espaço e valida o nome', () => {
  assert.equal(storeModel.normalizeName('  Mercado   Central  '), 'Mercado Central')
  assert.equal(storeModel.validateStoreName('  Feira   da Semana '), 'Feira da Semana')

  assert.throws(() => storeModel.validateStoreName(' M '), (err) => {
    assert.ok(err.fieldErrors.name)
    return true
  })
  assert.throws(() => storeModel.validateStoreName('x'.repeat(81)), (err) => {
    assert.ok(err.fieldErrors.name)
    return true
  })
})

test('observação de preço valida mercado, tipo, preço, quantidade e embalagem', () => {
  const observation = observationModel.validateObservation({
    storeName: '  Mercado   Central ',
    kind: 'paid',
    unitPrice: '9,90',
    quantity: '2',
    unit: 'kg',
    packageQuantity: '800',
    packageUnit: 'g',
    note: '  preço da semana  '
  })

  assert.equal(observation.storeName, 'Mercado Central')
  assert.equal(observation.kind, 'paid')
  assert.equal(observation.kindLabel, 'Pago')
  assert.equal(observation.unitPrice, '9.90')
  assert.equal(observation.unitPriceCents, 990)
  assert.equal(observation.quantity, '2')
  assert.equal(observation.unit, 'kg')
  assert.equal(observation.packageQuantity, '800')
  assert.equal(observation.packageUnit, 'g')
  assert.equal(observation.note, 'preço da semana')

  const defaults = observationModel.validateObservation({
    storeName: 'Feira',
    unitPrice: '5,00'
  })
  assert.equal(defaults.kind, 'seen')
  assert.equal(defaults.quantity, '1')
  assert.equal(defaults.unit, 'un')
  assert.equal(defaults.packageQuantity, null)

  assert.throws(
    () =>
      observationModel.validateObservation({
        storeName: 'M',
        kind: 'talvez',
        unitPrice: 'abc',
        quantity: '0',
        unit: 'tonelada',
        packageQuantity: '800'
      }),
    (err) => {
      assert.ok(err.fieldErrors.storeName)
      assert.ok(err.fieldErrors.kind)
      assert.ok(err.fieldErrors.unitPrice)
      assert.ok(err.fieldErrors.quantity)
      assert.ok(err.fieldErrors.unit)
      assert.ok(err.fieldErrors.package)
      return true
    }
  )
})

test('price.fromPriceRow lê a view unificada (compra e observação)', () => {
  const purchase = priceModel.fromPriceRow({
    source: 'purchase',
    purchase_id: '00000000-0000-4000-8000-000000000001',
    store_name: 'Mercado Central',
    finished_at: '2026-12-06T10:00:00Z',
    price: '10.00',
    bought: true,
    quantity: '2.000',
    unit: 'kg',
    unit_price: '5.00',
    package_quantity: null,
    package_unit: null
  })
  assert.equal(purchase.source, 'purchase')
  assert.equal(purchase.sourceLabel, 'Compra')
  assert.equal(purchase.unit, 'kg')
  assert.equal(purchase.situationLabel, 'Pago')
  assert.equal(purchase.packageText, null)

  const observation = priceModel.fromPriceRow({
    source: 'observation',
    observation_id: '00000000-0000-4000-8000-000000000003',
    store_name: 'Feira',
    finished_at: '2026-12-06T10:00:00Z',
    price: '20.00',
    bought: false,
    quantity: '2.000',
    unit: 'kg',
    unit_price: '10.00',
    package_quantity: '800.000',
    package_unit: 'g'
  })
  assert.equal(observation.source, 'observation')
  assert.equal(observation.sourceLabel, 'Registro')
  assert.equal(observation.situationLabel, 'Visto')
  assert.equal(observation.packageText, '800 g')
  assert.equal(observation.unitCents, 1000)
})

test('normalização por conteúdo usa a embalagem quando existir', () => {
  const packageRow = priceModel.fromPriceRow({
    source: 'purchase',
    store_name: 'Mercado Central',
    finished_at: '2026-12-06T10:00:00Z',
    price: '12.98',
    bought: true,
    quantity: '2.000',
    unit: 'un',
    unit_price: '6.49',
    package_quantity: '800.000',
    package_unit: 'g'
  })
  assert.equal(packageRow.normalizedText, 'R$ 8,11/kg')

  const mass = priceModel.normalizedPrice({
    price: '10.00',
    quantity: '2',
    unit: 'kg'
  })
  assert.equal(mass.text, 'R$ 5,00/kg')

  const count = priceModel.normalizedPrice({
    price: '9.00',
    quantity: '3',
    unit: 'un'
  })
  assert.equal(count.text, 'R$ 3,00/un')

  const volume = priceModel.normalizedPrice({
    price: '9.90',
    quantity: '2',
    unit: 'un',
    package_quantity: '500',
    package_unit: 'ml'
  })
  assert.equal(volume.text, 'R$ 9,90/L')

  const length = priceModel.normalizedPrice({
    price: '7.00',
    quantity: '100',
    unit: 'cm'
  })
  assert.equal(length.text, 'R$ 7,00/m')

  assert.equal(
    priceModel.normalizedPrice({ price: '1.00', quantity: '1', unit: null }),
    null
  )
})

test('variantes do produto normalizam, ordenam e elegem a melhor por base', () => {
  const rows = [
    {
      item_id: 'a',
      product_name: 'Leite',
      brand: 'Italac',
      source: 'purchase',
      store_name: 'Central',
      finished_at: '2026-11-12T10:00:00Z',
      price: '8.40',
      bought: true,
      quantity: '2.000',
      unit: 'un',
      unit_price: '4.20',
      package_quantity: '1.000',
      package_unit: 'L'
    },
    {
      item_id: 'b',
      product_name: 'Leite',
      brand: 'Ninho',
      source: 'observation',
      store_name: 'Bom Preço',
      finished_at: '2026-11-10T10:00:00Z',
      price: '5.49',
      bought: false,
      quantity: '1.000',
      unit: 'un',
      unit_price: '5.49',
      package_quantity: '400.000',
      package_unit: 'g'
    },
    {
      item_id: 'c',
      product_name: 'Leite',
      brand: 'Italac',
      source: 'purchase',
      store_name: 'Central',
      finished_at: '2026-11-11T10:00:00Z',
      price: '4.20',
      bought: true,
      quantity: '1.000',
      unit: 'un',
      unit_price: '4.20',
      package_quantity: '1.000',
      package_unit: 'L'
    },
    {
      item_id: 'd',
      product_name: 'Leite',
      brand: 'Ninho',
      source: 'purchase',
      store_name: 'Central',
      finished_at: '2026-11-09T10:00:00Z',
      price: '5.49',
      bought: true,
      quantity: '1.000',
      unit: 'un',
      unit_price: '5.49',
      package_quantity: '400.000',
      package_unit: 'g'
    },
    {
      item_id: 'e',
      product_name: 'Leite',
      brand: null,
      source: 'observation',
      store_name: 'X',
      finished_at: '2026-11-08T10:00:00Z',
      price: '1.00',
      bought: true,
      quantity: '1.000',
      unit: null,
      unit_price: '1.00',
      package_quantity: null,
      package_unit: null
    }
  ]

  const variants = rows.map((row) => priceModel.fromVariantRow(row))
  assert.equal(variants[0].normalizedText, 'R$ 4,20/L')
  assert.equal(variants[0].brand, 'Italac')
  assert.equal(variants[0].isPackage, true)
  assert.equal(variants[0].situationLabel, 'Pago')
  assert.equal(variants[0].sourceLabel, 'Compra')
  assert.equal(variants[1].normalizedText, 'R$ 13,73/kg')
  assert.equal(variants[1].situationLabel, 'Visto')

  const byPrice = priceModel.sortVariants(variants, 'preco')
  assert.deepEqual(
    byPrice.map((variant) => variant.itemId),
    ['a', 'c', 'b', 'd', 'e']
  )

  const byRecent = priceModel.sortVariants(variants, 'recente')
  assert.deepEqual(
    byRecent.map((variant) => variant.itemId),
    ['a', 'c', 'b', 'd', 'e']
  )

  const byBrand = priceModel.sortVariants(variants, 'marca')
  assert.deepEqual(
    byBrand.map((variant) => variant.itemId),
    ['a', 'c', 'b', 'd', 'e']
  )

  const byStore = priceModel.sortVariants(variants, 'mercado')
  assert.deepEqual(
    byStore.map((variant) => variant.itemId),
    ['b', 'a', 'c', 'd', 'e']
  )

  const sections = priceModel.groupVariantsByBase(variants, 'preco')
  assert.deepEqual(
    sections.map((section) => section.key),
    ['mass', 'volume', 'other']
  )
  assert.equal(sections[0].label, 'massa (kg)')
  assert.equal(sections[0].best.itemId, 'b')
  assert.equal(sections[1].label, 'volume (L)')
  assert.equal(sections[1].best.itemId, 'a')
  assert.equal(sections[0].variants.find((variant) => variant.itemId === 'b').isBest, true)
  assert.equal(sections[0].variants.find((variant) => variant.itemId === 'd').isBest, false)
  assert.equal(sections[2].best, null)
  assert.equal(sections[2].variants[0].isBest, false)

  const fallback = priceModel.sortVariants(variants, 'invalida')
  assert.deepEqual(
    fallback.map((variant) => variant.itemId),
    ['a', 'c', 'b', 'd', 'e']
  )
})

test('safeNextPath aceita só caminho interno', () => {
  assert.equal(purchaseModel.safeNextPath('/'), '/')
  assert.equal(purchaseModel.safeNextPath('/historico?x=1'), '/historico?x=1')
  assert.equal(purchaseModel.safeNextPath('https://evil.example'), null)
  assert.equal(purchaseModel.safeNextPath('//evil.example'), null)
  assert.equal(purchaseModel.safeNextPath('/\\evil'), null)
  assert.equal(purchaseModel.safeNextPath('javascript:alert(1)'), null)
  assert.equal(purchaseModel.safeNextPath(''), null)
})

test('toCents converte dinheiro sem float', () => {
  assert.equal(priceModel.toCents('12.34'), 1234)
  assert.equal(priceModel.toCents('0.05'), 5)
  assert.equal(priceModel.toCents('1234.5'), 123450)
  assert.equal(priceModel.toCents(null), null)
  assert.equal(priceModel.toCents('12.345'), null)
  assert.equal(priceModel.toCents('.50'), null)
})

test('buildSparkline sem pontos devolve null', () => {
  assert.equal(buildSparkline([]), null)
  assert.equal(buildSparkline([pricePoint(null, true, null)]), null)
})

test('buildSparkline com um ponto centraliza', () => {
  const sparkline = buildSparkline([pricePoint(500, true, '5,00')])

  assert.equal(sparkline.points.length, 1)
  assert.deepEqual({ x: sparkline.points[0].x, y: sparkline.points[0].y }, { x: 50, y: 20 })
  assert.equal(sparkline.polyline, '50,20')
  assert.match(sparkline.label, /1 registro/)
  assert.match(sparkline.label, /R\$ 5,00 a R\$ 5,00/)
})

test('buildSparkline com vários pontos desenha do mais antigo ao mais recente', () => {
  const sparkline = buildSparkline([
    pricePoint(1000, true, '10,00'),
    pricePoint(500, false, '5,00'),
    pricePoint(750, true, '7,50')
  ])

  assert.equal(sparkline.points.length, 3)
  assert.deepEqual(
    sparkline.points.map((point) => point.unitPriceText),
    ['7,50', '5,00', '10,00']
  )
  assert.deepEqual(
    sparkline.points.map((point) => point.bought),
    [true, false, true]
  )
  assert.deepEqual(
    sparkline.points.map((point) => point.x),
    [4, 50, 96]
  )
  assert.equal(sparkline.polyline, '4,20 50,34 96,6')
  assert.match(sparkline.label, /3 registro/)
  assert.match(sparkline.label, /R\$ 5,00 a R\$ 10,00/)
})

test('buildSparkline ignora registro sem preço unitário', () => {
  const sparkline = buildSparkline([pricePoint(null, false, null), pricePoint(500, true, '5,00')])

  assert.equal(sparkline.points.length, 1)
  assert.equal(sparkline.points[0].unitPriceText, '5,00')
})

after(async () => {
  await db.close()
})
