'use strict'

const { ValidationError } = require('./errors')
const itemModel = require('./item.model')
const { PURCHASE_LIMITS, isUuid, UNIT_VALUES } = require('./constants')

const DEFAULT_STORE_NAME = 'Mercado'

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short'
})

function normalizeStoreName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizeNotes(value) {
  const notes = String(value || '').trim()
  return notes.length > 0 ? notes : null
}

/**
 * Aceita apenas caminho interno para redirecionamentos (“Salvar e sair”).
 * Bloqueia `//host`, `http:`, barras invertidas e quebras de linha.
 */
function safeNextPath(value) {
  const raw = String(value === undefined || value === null ? '' : value).trim()

  if (!raw.startsWith('/')) return null
  if (raw.startsWith('//')) return null
  if (raw.includes('\\') || /[\r\n]/.test(raw)) return null

  return raw
}

/**
 * Preço é dinheiro: tratado como string com 2 casas, nunca float.
 * Aceita vírgula ou ponto e devolve a forma canônica "123.45".
 */
function parsePrice(value) {
  const cleaned = String(value === undefined || value === null ? '' : value)
    .trim()
    .replace(/^R\$\s*/i, '')
    .replace(/\s+/g, '')

  if (cleaned === '') return null

  // Aceita "1.234,56" (pt-BR) e "1234.56" (formulário/inglês).
  const raw = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned

  if (!/^\d{1,6}(\.\d{1,2})?$/.test(raw)) return null

  const [integerPart, decimalPart = ''] = raw.split('.')
  const integer = integerPart.replace(/^0+(?=\d)/, '')

  return `${integer}.${decimalPart.padEnd(2, '0')}`
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') return null

  const [integerPart, decimalPart = ''] = String(value).replace(',', '.').split('.')
  const integer = integerPart.replace(/^0+(?=\d)/, '')

  return `${integer},${decimalPart.padEnd(2, '0').slice(0, 2)}`
}

/**
 * Dinheiro em string decimal ("12.34") para centavos inteiros.
 * Não usa float e nunca é usado para gravar valores.
 */
function moneyToCents(value) {
  if (value === null || value === undefined || value === '') return null

  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value).trim())
  if (!match) return null

  return Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'))
}

function centsToDecimal(cents) {
  if (cents === null || cents === undefined) return null

  const sign = cents < 0 ? '-' : ''
  const absolute = Math.abs(cents)
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, '0')}`
}

/**
 * Quantidade canônica ("2.5") para milésimos inteiros.
 * `numeric(10,3)` aceita até 3 casas, então 1 unidade = 1000.
 */
function quantityToMilli(value) {
  const canonical = itemModel.parseQuantity(value)
  if (canonical === null) return null

  const [integerPart, decimalPart = ''] = canonical.split('.')
  return (
    Number(integerPart) * 1000 +
    Number(decimalPart.padEnd(3, '0').slice(0, 3))
  )
}

/**
 * Total da linha em centavos: unitário × quantidade, arredondado ao centavo.
 * Ex.: R$ 5,00 × 2,5 = 1250 centavos.
 */
function lineTotalCents(unitPrice, quantity) {
  const unitCents = moneyToCents(unitPrice)
  const milli = quantityToMilli(quantity)

  if (unitCents === null || milli === null) return null

  return Math.round((unitCents * milli) / 1000)
}

function parseBought(value) {
  if (value === undefined || value === null || value === '') return null

  const key = String(value).trim().toLowerCase()

  if (['true', '1', 'sim', 'comprado'].includes(key)) return true
  if (['false', '0', 'nao', 'não', 'não comprado'].includes(key)) return false

  return undefined
}

function validateStart(input = {}) {
  const errors = {}
  const rawStoreName = normalizeStoreName(input.storeName)
  const storeName = rawStoreName || DEFAULT_STORE_NAME
  const notes = normalizeNotes(input.notes)

  if (rawStoreName && rawStoreName.length < PURCHASE_LIMITS.storeNameMin) {
    errors.storeName = `Informe a loja (mínimo ${PURCHASE_LIMITS.storeNameMin} caracteres).`
  }
  if (storeName.length > PURCHASE_LIMITS.storeNameMax) {
    errors.storeName = `A loja deve ter no máximo ${PURCHASE_LIMITS.storeNameMax} caracteres.`
  }
  if (notes && notes.length > PURCHASE_LIMITS.notesMax) {
    errors.notes = `A observação deve ter no máximo ${PURCHASE_LIMITS.notesMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { storeName, notes }
}

function validateChecklistItem(input = {}) {
  const errors = {}

  const bought = parseBought(input.bought)
  if (bought === undefined) {
    errors.bought = 'Escolha comprado, não comprado ou sem marcação.'
  }

  const quantity = itemModel.parseQuantity(input.quantity)
  if (quantity === null) {
    errors.quantity = 'Informe uma quantidade entre 0,001 e 99.999.'
  }

  const rawPrice = String(input.price === undefined || input.price === null ? '' : input.price).trim()
  const price = parsePrice(rawPrice)
  if (rawPrice !== '' && price === null) {
    errors.price = 'Informe um preço válido (até 999.999,99).'
  }

  const note = normalizeNotes(input.note)
  if (note && note.length > PURCHASE_LIMITS.notesMax) {
    errors.note = `A observação deve ter no máximo ${PURCHASE_LIMITS.notesMax} caracteres.`
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { bought, quantity, price, note }
}

/**
 * Valida um item do carrinho em lote: situação, quantidade, preço unitário
 * e observação. O total da linha é calculado em centavos e vira `price`.
 */
function validateCartEntry(input = {}) {
  const errors = {}

  const bought = parseBought(input.bought)
  if (bought === undefined) {
    errors.bought = 'Escolha No carrinho, Não peguei ou A decidir.'
  }

  const quantity = itemModel.parseQuantity(input.quantity)
  if (quantity === null) {
    errors.quantity = 'Informe uma quantidade entre 0,001 e 99.999.'
  }

  const rawUnitPrice = String(
    input.unitPrice === undefined || input.unitPrice === null ? '' : input.unitPrice
  ).trim()
  const unitPrice = parsePrice(rawUnitPrice)
  if (rawUnitPrice !== '' && unitPrice === null) {
    errors.unitPrice = 'Informe um preço unitário válido (até 999.999,99).'
  }

  const note = normalizeNotes(input.note)
  if (note && note.length > PURCHASE_LIMITS.notesMax) {
    errors.note = `A observação deve ter no máximo ${PURCHASE_LIMITS.notesMax} caracteres.`
  }

  const unit = String(input.unit || '').trim() || 'un'
  if (!UNIT_VALUES.includes(unit)) {
    errors.unit = 'Escolha uma unidade válida.'
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  const totalCents =
    unitPrice === null ? null : lineTotalCents(unitPrice, quantity)

  return {
    bought,
    quantity,
    unit,
    unitPrice,
    unitPriceCents: moneyToCents(unitPrice),
    lineTotalCents: totalCents,
    price: centsToDecimal(totalCents),
    note
  }
}

function batchItemIds(body = {}) {
  const raw = body.itemId
  const ids = Array.isArray(raw) ? raw : raw ? [raw] : []
  const seen = new Set()

  return ids
    .map((id) => String(id))
    .filter((id) => {
      if (!isUuid(id) || seen.has(id)) return false
      seen.add(id)
      return true
    })
}

/**
 * Extrai os itens do formulário em lote. Os nomes têm o `itemId` no final
 * (`bought_<id>`, `quantity_<id>`, ...), então itens recolhidos também são lidos.
 */
function entriesFromCartBody(body = {}) {
  return batchItemIds(body).map((itemId) => ({
    itemId,
    bought: body[`bought_${itemId}`] === undefined ? '' : String(body[`bought_${itemId}`]),
    quantity:
      body[`quantity_${itemId}`] === undefined ? '' : String(body[`quantity_${itemId}`]),
    unitPrice:
      body[`unitPrice_${itemId}`] === undefined ? '' : String(body[`unitPrice_${itemId}`]),
    unit: body[`unit_${itemId}`] === undefined ? '' : String(body[`unit_${itemId}`]),
    note: body[`note_${itemId}`] === undefined ? '' : String(body[`note_${itemId}`])
  }))
}

/**
 * Valores digitados por item, usados para re-renderizar após erro sem
 * perder o que o usuário preencheu.
 */
function cartValuesFromBody(body = {}) {
  const values = {}

  for (const itemId of batchItemIds(body)) {
    values[itemId] = {
      bought: body[`bought_${itemId}`] === undefined ? '' : String(body[`bought_${itemId}`]),
      quantity:
        body[`quantity_${itemId}`] === undefined ? '' : String(body[`quantity_${itemId}`]),
      unitPrice:
        body[`unitPrice_${itemId}`] === undefined ? '' : String(body[`unitPrice_${itemId}`]),
      unit: body[`unit_${itemId}`] === undefined ? '' : String(body[`unit_${itemId}`]),
      note: body[`note_${itemId}`] === undefined ? '' : String(body[`note_${itemId}`])
    }
  }

  return values
}

function fromRow(row) {
  if (!row) return null

  return {
    id: row.id,
    familyId: row.family_id,
    storeName: row.store_name,
    storeId: row.store_id || null,
    status: row.status,
    startedBy: row.started_by,
    startedByName: row.started_by_name || null,
    startedAt: row.started_at,
    startedAtText: formatDateTime(row.started_at),
    finishedAt: row.finished_at,
    finishedAtText: formatDateTime(row.finished_at),
    notes: row.notes
  }
}

function fromItemRow(row) {
  if (!row) return null

  const bought = row.bought === null || row.bought === undefined ? null : Boolean(row.bought)
  const hasLastPrice = row.last_unit_price !== null && row.last_unit_price !== undefined
  const packageQuantity =
    row.package_quantity === null || row.package_quantity === undefined
      ? null
      : itemModel.canonicalQuantity(row.package_quantity)
  const packageUnit = row.package_unit || null
  const hasPackage = packageQuantity !== null && Boolean(packageUnit)

  return {
    id: row.id,
    purchaseId: row.purchase_id,
    itemId: row.item_id,
    name: row.product_name || row.name,
    productName: row.product_name || row.name,
    brand: row.brand || null,
    isPackage: Boolean(row.is_package),
    packageQuantity,
    packageQuantityText:
      packageQuantity === null ? null : itemModel.formatQuantity(packageQuantity),
    packageUnit,
    packageText: hasPackage
      ? `${itemModel.formatQuantity(packageQuantity)} ${packageUnit}`
      : null,
    priority: row.priority,
    priorityLabel: row.priority === 1 ? 'Alta' : row.priority === 3 ? 'Baixa' : 'Média',
    unit: row.purchase_unit || row.unit,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    categoryPosition: row.category_position,
    itemNotes: row.item_notes,
    bought,
    boughtLabel: bought === true ? 'Comprado' : bought === false ? 'Não comprado' : 'Sem marcação',
    cartSituationLabel:
      bought === true ? 'No carrinho' : bought === false ? 'Não peguei' : 'A decidir',
    quantity: itemModel.canonicalQuantity(row.quantity),
    quantityText: itemModel.formatQuantity(row.quantity),
    price: row.price === null || row.price === undefined ? null : String(row.price),
    priceText: formatPrice(row.price),
    unitPrice:
      row.unit_price === null || row.unit_price === undefined
        ? null
        : String(row.unit_price),
    unitPriceText: formatPrice(row.unit_price),
    lastUnitPriceText: hasLastPrice ? formatPrice(row.last_unit_price) : null,
    lastPriceSituationLabel: hasLastPrice
      ? row.last_bought === true
        ? 'Pago'
        : 'Visto'
      : null,
    lastPriceStore: hasLastPrice ? row.last_store_name || null : null,
    lastPriceAtText: hasLastPrice ? formatDateTime(row.last_finished_at) : null,
    note: row.note,
    updatedBy: row.updated_by,
    updatedByName: row.updated_by_name || null,
    updatedAt: row.updated_at
  }
}

function fromSummaryRow(row) {
  const estimatedTotal =
    row.estimated_total === null || row.estimated_total === undefined
      ? row.total_spent
      : row.estimated_total

  return {
    totalItems: Number(row.total_items),
    boughtCount: Number(row.bought_count),
    notBoughtCount: Number(row.not_bought_count),
    unmarkedCount: Number(row.unmarked_count),
    selectedCount: Number(row.selected_count === undefined ? row.bought_count : row.selected_count),
    totalSpent:
      row.total_spent === null || row.total_spent === undefined ? '0' : String(row.total_spent),
    totalSpentText: formatPrice(row.total_spent) || '0,00',
    estimatedTotal:
      estimatedTotal === null || estimatedTotal === undefined ? '0' : String(estimatedTotal),
    estimatedTotalText: formatPrice(estimatedTotal) || '0,00'
  }
}

function formatDateTime(value) {
  if (!value) return ''
  return DATE_TIME_FORMATTER.format(new Date(value))
}

function emptyStartValues() {
  return { storeName: '', notes: '' }
}

function valuesFromStartBody(body = {}) {
  return {
    storeName: body.storeName || '',
    notes: body.notes || ''
  }
}

function valuesFromChecklistBody(body = {}) {
  return {
    bought:
      body.bought === undefined || body.bought === null ? '' : String(body.bought),
    quantity: body.quantity || '1',
    price: body.price || '',
    note: body.note || ''
  }
}

module.exports = {
  DEFAULT_STORE_NAME,
  normalizeStoreName,
  normalizeNotes,
  safeNextPath,
  parsePrice,
  formatPrice,
  moneyToCents,
  centsToDecimal,
  quantityToMilli,
  lineTotalCents,
  parseBought,
  validateStart,
  validateChecklistItem,
  validateCartEntry,
  entriesFromCartBody,
  cartValuesFromBody,
  fromRow,
  fromItemRow,
  fromSummaryRow,
  formatDateTime,
  emptyStartValues,
  valuesFromStartBody,
  valuesFromChecklistBody
}
