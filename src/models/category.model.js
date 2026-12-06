'use strict'

const { ValidationError } = require('./errors')
const { CATEGORY_LIMITS } = require('./constants')

function normalizeName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function validateCategoryName(value) {
  const name = normalizeName(value)

  if (name.length < CATEGORY_LIMITS.nameMin) {
    throw new ValidationError({
      name: `Informe o nome da categoria (mínimo ${CATEGORY_LIMITS.nameMin} caracteres).`
    })
  }
  if (name.length > CATEGORY_LIMITS.nameMax) {
    throw new ValidationError({
      name: `O nome da categoria deve ter no máximo ${CATEGORY_LIMITS.nameMax} caracteres.`
    })
  }

  return name
}

function fromRow(row) {
  if (!row) return null

  const category = {
    id: row.id,
    familyId: row.family_id,
    name: row.name,
    position: row.position,
    createdAt: row.created_at
  }

  if (row.item_count !== undefined) category.itemCount = Number(row.item_count)

  return category
}

module.exports = {
  normalizeName,
  validateCategoryName,
  fromRow
}
