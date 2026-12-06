'use strict'

const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const purchaseModel = require('../src/models/purchase.model')
const itemModel = require('../src/models/item.model')
const priceModel = require('../src/models/price.model')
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
