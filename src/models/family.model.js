'use strict'

const { ValidationError } = require('./errors')

const INVITE_CODE_LENGTH = 8
// Alfabeto sem caracteres ambíguos (I, O, 0, 1).
const INVITE_CODE_RE = /^[A-HJ-NP-Z2-9]{8}$/

function normalizeFamilyName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizeInviteCode(value) {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
}

function isValidInviteCode(code) {
  return INVITE_CODE_RE.test(code)
}

function validateFamilyName(value) {
  const name = normalizeFamilyName(value)

  if (name.length < 2) {
    throw new ValidationError({ name: 'Informe o nome da família (mínimo 2 caracteres).' })
  }
  if (name.length > 60) {
    throw new ValidationError({ name: 'O nome da família deve ter no máximo 60 caracteres.' })
  }

  return name
}

function defaultFamilyName(userName) {
  const firstName = normalizeFamilyName(userName).split(' ')[0] || 'Nova'
  return `Família de ${firstName.slice(0, 45)}`
}

function fromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    inviteCode: row.invite_code,
    createdBy: row.created_by,
    createdAt: row.created_at
  }
}

module.exports = {
  INVITE_CODE_LENGTH,
  normalizeFamilyName,
  normalizeInviteCode,
  isValidInviteCode,
  validateFamilyName,
  defaultFamilyName,
  fromRow
}
