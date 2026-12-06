'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const calculator = require('../src/public/js/calculator')

test('12 rolos de 30 m por R$ 9,90 viram 360 m e R$ 2,75/100 m', () => {
  const result = calculator.calculate(
    { price: '9,90', measure: '30', unit: 'm', count: '12' },
    { price: '8,50', measure: '40', unit: 'm', count: '8' }
  )

  assert.equal(result.status, 'ok')
  assert.equal(result.winner, 'B')
  assert.equal(result.offers.A.totalText, '360 m')
  assert.equal(result.offers.A.normalizedText, 'R$ 2,75/100 m')
  assert.equal(result.offers.B.normalizedText, 'R$ 2,66/100 m')
  assert.equal(result.referenceText, '360 m')
  assert.equal(
    result.economyText,
    'Para os mesmos 360 m, B custaria R$ 9,56 — economia de R$ 0,34.'
  )
  assert.equal(result.differenceText, 'Diferença de R$ 0,09/100 m.')
})

test('cm é normalizado para metros: 100 cm = 1 m', () => {
  const result = calculator.calculate(
    { price: '7,00', measure: '100', unit: 'cm', count: '1' },
    { price: '8,00', measure: '1', unit: 'm', count: '1' }
  )

  assert.equal(result.status, 'ok')
  assert.equal(result.winner, 'A')
  assert.equal(result.offers.A.normalizedText, 'R$ 7,00/m')
  assert.equal(
    result.economyText,
    'Para os mesmos 1 m, A custaria R$ 7,00 — economia de R$ 1,00.'
  )
})

test('multiplicador vazio vale 1 e produz o mesmo resultado', () => {
  const withoutCount = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '' },
    { price: '4,00', measure: '500', unit: 'g', count: '1' }
  )
  const withCount = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '1' },
    { price: '4,00', measure: '500', unit: 'g', count: '1' }
  )

  assert.deepEqual(withoutCount, withCount)
  assert.equal(withoutCount.winner, 'B')
})

test('bases diferentes não destacam ninguém', () => {
  const result = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '1' },
    { price: '5,00', measure: '1', unit: 'm', count: '1' }
  )

  assert.equal(result.status, 'mixed')
  assert.equal(result.winner, null)
  assert.match(result.message, /mesma base/)
})

test('entrada incompleta ou inválida fica neutra', () => {
  const incomplete = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '1' },
    { price: '', measure: '500', unit: 'g', count: '1' }
  )
  const invalid = calculator.calculate(
    { price: 'abc', measure: '1', unit: 'kg', count: '1' },
    { price: '5,00', measure: '500', unit: 'g', count: '1' }
  )

  assert.equal(incomplete.status, 'incomplete')
  assert.equal(incomplete.winner, null)
  assert.equal(invalid.status, 'incomplete')
  assert.equal(invalid.winner, null)
})

test('economia no mesmo tamanho usa o maior total como referência', () => {
  const result = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '1' },
    { price: '4,00', measure: '500', unit: 'g', count: '1' }
  )

  assert.equal(result.winner, 'B')
  assert.equal(result.referenceText, '1 kg')
  assert.equal(
    result.economyText,
    'Para os mesmos 1 kg, B custaria R$ 8,00 — economia de R$ 2,00.'
  )
})

test('empate técnico não tem vencedor', () => {
  const result = calculator.calculate(
    { price: '10,00', measure: '1', unit: 'kg', count: '1' },
    { price: '10,00', measure: '1000', unit: 'g', count: '1' }
  )

  assert.equal(result.status, 'tie')
  assert.equal(result.winner, null)
  assert.equal(result.summaryText, 'Mesmo preço por unidade')
})

test('contagem e pct usam a mesma base', () => {
  const result = calculator.calculate(
    { price: '10,00', measure: '2', unit: 'un', count: '1' },
    { price: '14,00', measure: '3', unit: 'pct', count: '1' }
  )

  assert.equal(result.status, 'ok')
  assert.equal(result.winner, 'B')
  assert.equal(result.offers.A.normalizedText, 'R$ 5,00/un')
  assert.equal(result.offers.B.normalizedText, 'R$ 4,67/un')
})

test('preço aceita pt-BR, R$ e quantidade com vírgula', () => {
  assert.equal(calculator.parsePriceCents('R$ 1.234,56'), 123456)
  assert.equal(calculator.parsePriceCents('9,90'), 990)
  assert.equal(calculator.parsePriceCents('abc'), null)
  assert.equal(calculator.parseQuantityMilli('1,5'), 1500)
  assert.equal(calculator.parseQuantityMilli('0'), null)
})
