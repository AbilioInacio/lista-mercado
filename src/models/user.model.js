'use strict'

const { ValidationError } = require('./errors')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN = 8
const PASSWORD_MAX = 72

function normalizeName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ')
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

function validateRegistration(input = {}) {
  const errors = {}
  const name = normalizeName(input.name)
  const email = normalizeEmail(input.email)
  const password = String(input.password || '')
  const passwordConfirm = String(input.passwordConfirm || '')

  if (name.length < 2) errors.name = 'Informe seu nome (mínimo 2 caracteres).'
  if (name.length > 60) errors.name = 'O nome deve ter no máximo 60 caracteres.'
  if (!EMAIL_RE.test(email)) errors.email = 'Informe um e-mail válido.'
  if (email.length > 160) errors.email = 'E-mail muito longo.'
  if (password.length < PASSWORD_MIN) {
    errors.password = `A senha deve ter pelo menos ${PASSWORD_MIN} caracteres.`
  }
  if (password.length > PASSWORD_MAX) {
    errors.password = `A senha deve ter no máximo ${PASSWORD_MAX} caracteres.`
  }
  if (password !== passwordConfirm) errors.passwordConfirm = 'As senhas não conferem.'

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { name, email, password }
}

function validateLogin(input = {}) {
  const errors = {}
  const email = normalizeEmail(input.email)
  const password = String(input.password || '')

  if (!EMAIL_RE.test(email)) errors.email = 'Informe um e-mail válido.'
  if (password.length === 0) errors.password = 'Informe sua senha.'

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  return { email, password }
}

/**
 * Converte uma linha do banco para o domínio.
 * `passwordHash` só é incluído quando `withSecret` é true (uso interno do login).
 */
function fromRow(row, { withSecret = false } = {}) {
  if (!row) return null

  const user = {
    id: row.id,
    name: row.name,
    email: row.email,
    familyId: row.family_id,
    createdAt: row.created_at
  }

  if (withSecret) user.passwordHash = row.password_hash

  return user
}

function toPublic(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    familyId: user.familyId
  }
}

module.exports = {
  normalizeName,
  normalizeEmail,
  validateRegistration,
  validateLogin,
  fromRow,
  toPublic
}
