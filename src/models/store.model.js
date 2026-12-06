'use strict'

const { ValidationError } = require('./errors')
const { STORE_LIMITS } = require('./constants')

/** Mercado é texto livre normalizado: sem espaços nas pontas e sem espaços duplicados. */
function normalizeName(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
}

function validateStoreName(value) {
  const name = normalizeName(value)

  if (name.length < STORE_LIMITS.nameMin) {
    throw new ValidationError({
      name: `Informe o mercado (mínimo ${STORE_LIMITS.nameMin} caracteres).`
    })
  }
  if (name.length > STORE_LIMITS.nameMax) {
    throw new ValidationError({
      name: `O mercado deve ter no máximo ${STORE_LIMITS.nameMax} caracteres.`
    })
  }

  return name
}

function fromRow(row) {
  if (!row) return null

  return {
    id: row.id,
    familyId: row.family_id,
    name: row.name,
    createdAt: row.created_at
  }
}

module.exports = {
  normalizeName,
  validateStoreName,
  fromRow
}
