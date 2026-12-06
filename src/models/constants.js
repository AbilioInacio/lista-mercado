'use strict'

/**
 * Constantes de domínio compartilhadas entre models, services e views.
 * Não dependem de banco, HTTP ou configuração.
 */

const PRIORITIES = Object.freeze([
  { value: 1, key: 'alta', label: 'Alta' },
  { value: 2, key: 'media', label: 'Média' },
  { value: 3, key: 'baixa', label: 'Baixa' }
])

const PRIORITY_VALUES = Object.freeze([1, 2, 3])

const PRIORITY_LABELS = Object.freeze({
  1: 'Alta',
  2: 'Média',
  3: 'Baixa'
})

// Aceita o número ("1") ou a chave textual ("alta", "média").
const PRIORITY_BY_KEY = Object.freeze({
  1: 1,
  2: 2,
  3: 3,
  alta: 1,
  media: 2,
  média: 2,
  baixa: 3
})

const UNITS = Object.freeze([
  { value: 'un', label: 'un (unidade)' },
  { value: 'kg', label: 'kg (quilo)' },
  { value: 'g', label: 'g (grama)' },
  { value: 'L', label: 'L (litro)' },
  { value: 'ml', label: 'ml (mililitro)' },
  { value: 'm', label: 'm (metro)' },
  { value: 'cm', label: 'cm (centímetro)' },
  { value: 'pct', label: 'pct (pacote)' }
])

const UNIT_VALUES = Object.freeze(UNITS.map((unit) => unit.value))

const UNIT_LABELS = Object.freeze(
  Object.fromEntries(UNITS.map((unit) => [unit.value, unit.value]))
)

/**
 * Grupos e fatores de normalização no servidor (M12/M13). Espelham o
 * `calculator.js` para o preço por kg/L/m/un.
 */
const UNIT_GROUPS = Object.freeze({
  kg: { group: 'mass', factor: 1000, displayFactor: 1000, baseLabel: 'kg' },
  g: { group: 'mass', factor: 1, displayFactor: 1000, baseLabel: 'kg' },
  L: { group: 'volume', factor: 1000, displayFactor: 1000, baseLabel: 'L' },
  ml: { group: 'volume', factor: 1, displayFactor: 1000, baseLabel: 'L' },
  m: { group: 'length', factor: 1000, displayFactor: 1000, baseLabel: 'm' },
  cm: { group: 'length', factor: 10, displayFactor: 1000, baseLabel: 'm' },
  un: { group: 'count', factor: 1, displayFactor: 1, baseLabel: 'un' },
  pct: { group: 'count', factor: 1, displayFactor: 1, baseLabel: 'un' }
})

const UNIT_GROUP_LABELS = Object.freeze({
  mass: 'massa (kg)',
  volume: 'volume (L)',
  length: 'comprimento (m)',
  count: 'contagem (un)'
})

const ITEM_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 80,
  notesMax: 500,
  quantityMax: 99999
})

const CATEGORY_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 40
})

const PURCHASE_LIMITS = Object.freeze({
  storeNameMin: 2,
  storeNameMax: 80,
  notesMax: 500
})

const STORE_LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 80
})

const PRICE_KINDS = Object.freeze([
  { value: 'seen', label: 'Visto' },
  { value: 'paid', label: 'Pago' }
])

const PRICE_KIND_VALUES = Object.freeze(PRICE_KINDS.map((kind) => kind.value))

const PRICE_KIND_LABELS = Object.freeze(
  Object.fromEntries(PRICE_KINDS.map((kind) => [kind.value, kind.label]))
)

const PRICE_OBSERVATION_LIMITS = Object.freeze({
  noteMax: 500
})

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isUuid(value) {
  return typeof value === 'string' && UUID_RE.test(value)
}

module.exports = {
  PRIORITIES,
  PRIORITY_VALUES,
  PRIORITY_LABELS,
  PRIORITY_BY_KEY,
  UNITS,
  UNIT_VALUES,
  UNIT_LABELS,
  UNIT_GROUPS,
  UNIT_GROUP_LABELS,
  ITEM_LIMITS,
  CATEGORY_LIMITS,
  PURCHASE_LIMITS,
  STORE_LIMITS,
  PRICE_KINDS,
  PRICE_KIND_VALUES,
  PRICE_KIND_LABELS,
  PRICE_OBSERVATION_LIMITS,
  isUuid
}
