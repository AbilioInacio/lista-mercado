'use strict'

const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const purchaseModel = require('../src/models/purchase.model')
const itemModel = require('../src/models/item.model')
const priceModel = require('../src/models/price.model')
const comparisonModel = require('../src/models/comparison.model')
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

test('comparação normaliza massa, volume e contagem', () => {
  const mass = comparisonModel.buildComparison([
    { name: 'Pacote 1 kg', quantity: '1', unit: 'kg', price: '10,00' },
    { name: 'Pacote 500 g', quantity: '500', unit: 'g', price: '4,00' }
  ])
  assert.equal(mass.baseLabel, 'kg')
  assert.equal(mass.best.name, 'Pacote 500 g')
  assert.equal(mass.best.normalizedText, 'R$ 8,00/kg')
  assert.equal(mass.offers[1].normalizedText, 'R$ 10,00/kg')
  assert.equal(mass.offers[1].differenceText, '+25%')

  const volume = comparisonModel.buildComparison([
    { name: 'Galão 1 L', quantity: '1', unit: 'L', price: '5,00' },
    { name: 'Frasco 500 ml', quantity: '500', unit: 'ml', price: '9,90' }
  ])
  assert.equal(volume.baseLabel, 'L')
  assert.equal(volume.best.normalizedText, 'R$ 5,00/L')

  const count = comparisonModel.buildComparison([
    { name: 'Pacote 2 un', quantity: '2', unit: 'un', price: '10,00' },
    { name: 'Unidade', quantity: '1', unit: 'un', price: '6,00' }
  ])
  assert.equal(count.baseLabel, 'un')
  assert.equal(count.best.normalizedText, 'R$ 5,00/un')
})

test('comparação por rendimento usa o custo de uso', () => {
  const result = comparisonModel.buildComparison([
    {
      name: 'Diluído',
      quantity: '500',
      unit: 'ml',
      price: '9,90',
      yieldQuantity: '5',
      yieldUnit: 'L'
    },
    { name: 'Pronto', quantity: '1', unit: 'L', price: '5,00' }
  ])

  assert.equal(result.best.name, 'Diluído')
  assert.equal(result.best.normalizedText, 'R$ 19,80/L')
  assert.equal(result.best.useCostText, 'R$ 1,98/L')
  assert.equal(result.best.yieldText, '5 L')
  assert.equal(result.mixedYield, true)
})

test('comparação rejeita menos de duas ofertas e unidades incompatíveis', () => {
  assert.throws(
    () => comparisonModel.buildComparison([{ quantity: '1', unit: 'kg', price: '10,00' }]),
    (err) => {
      assert.ok(err.fieldErrors.form)
      return true
    }
  )

  assert.throws(
    () =>
      comparisonModel.buildComparison([
        { quantity: '1', unit: 'kg', price: '10,00' },
        { quantity: '1', unit: 'L', price: '5,00' }
      ]),
    (err) => {
      assert.match(err.fieldErrors.form, /mesma base/)
      return true
    }
  )

  assert.throws(
    () =>
      comparisonModel.buildComparison([
        { quantity: '1', unit: 'kg', price: '10,00' },
        { quantity: '500', unit: 'ml', price: '4,00' }
      ]),
    (err) => {
      assert.match(err.fieldErrors.form, /mesma base/)
      return true
    }
  )
})

test('rowsFromBody preserva quatro linhas e limita a seis', () => {
  const empty = comparisonModel.rowsFromBody({})
  assert.equal(empty.length, 4)
  assert.equal(empty[0].unit, 'un')

  const rows = comparisonModel.rowsFromBody({
    name: ['A', 'B', 'C', 'D', 'E', 'F'],
    quantity: ['1', '2', '3', '4', '5', '6'],
    unit: ['kg', 'kg', 'kg', 'kg', 'kg', 'kg'],
    price: ['1', '2', '3', '4', '5', '6']
  })
  assert.equal(rows.length, 6)
  assert.equal(rows[5].name, 'F')

  const tooMany = comparisonModel.rowsFromBody({
    name: ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  })
  assert.equal(tooMany.length, 6)
})

test('buildSparkline ignora registro sem preço unitário', () => {
  const sparkline = buildSparkline([pricePoint(null, false, null), pricePoint(500, true, '5,00')])

  assert.equal(sparkline.points.length, 1)
  assert.equal(sparkline.points[0].unitPriceText, '5,00')
})

after(async () => {
  await db.close()
})
