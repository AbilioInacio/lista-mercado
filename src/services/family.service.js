'use strict'

const crypto = require('node:crypto')

const db = require('../db/pool')
const familyModel = require('../models/family.model')
const familiesRepo = require('../repositories/families.repo')
const usersRepo = require('../repositories/users.repo')
const {
  ValidationError,
  NotFoundError,
  ForbiddenError,
  ConflictError
} = require('../models/errors')

// 32 caracteres, sem I, O, 0, 1. 256 % 32 === 0, então não há viés no módulo.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateInviteCode() {
  const bytes = crypto.randomBytes(8)
  let code = ''
  for (let i = 0; i < 8; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length]
  }
  return code
}

async function nextInviteCode(client) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateInviteCode()
    const existing = await familiesRepo.findByInviteCode(code, client)
    if (!existing) return code
  }
  throw new ConflictError('Não foi possível gerar um código de convite. Tente novamente.')
}

/**
 * Cria a família, gera o código e aplica as categorias padrão.
 * Deve ser chamada dentro de uma transação por quem já tem um client.
 */
async function createFamily(name, createdBy, client) {
  const familyName = familyModel.validateFamilyName(name)
  const inviteCode = await nextInviteCode(client)

  const family = await familiesRepo.create({ name: familyName, inviteCode, createdBy }, client)
  await familiesRepo.seedCategories(family.id, client)

  return family
}

async function getOverview(user) {
  if (!user.familyId) throw new NotFoundError('Você ainda não pertence a uma família.')

  const family = await familiesRepo.findById(user.familyId)
  if (!family) throw new NotFoundError('Família não encontrada.')

  const members = await usersRepo.listByFamily(family.id)
  return { family, members }
}

async function renameFamily(user, name) {
  const familyName = familyModel.validateFamilyName(name)
  await familiesRepo.updateName(user.familyId, familyName)
  return familyName
}

async function rotateInviteCode(user) {
  const inviteCode = await nextInviteCode(db)
  await familiesRepo.updateInviteCode(user.familyId, inviteCode)
  return inviteCode
}

async function getJoinContext(user) {
  const currentFamily = user.familyId
    ? await familiesRepo.findById(user.familyId)
    : null
  const memberCount = user.familyId ? await usersRepo.countByFamily(user.familyId) : 0
  const itemCount = user.familyId ? await familiesRepo.countItems(user.familyId) : 0

  return {
    currentFamily,
    memberCount,
    itemCount,
    canSwitch: memberCount <= 1,
    hasItems: itemCount > 0
  }
}

/**
 * Move o usuário para outra família.
 * Só permitido quando ele é o único membro da família atual.
 * A família anterior (e seus itens) é apagada em cascata.
 */
async function joinByCode(user, { code, confirm }) {
  const inviteCode = familyModel.normalizeInviteCode(code)

  if (!familyModel.isValidInviteCode(inviteCode)) {
    throw new ValidationError({ code: 'Informe o código de 8 caracteres.' })
  }

  const target = await familiesRepo.findByInviteCode(inviteCode)
  if (!target) {
    throw new ValidationError({ code: 'Código inválido ou expirado.' })
  }
  if (target.id === user.familyId) {
    throw new ValidationError({ code: 'Você já está nesta família.' })
  }

  const context = await getJoinContext(user)

  if (!context.canSwitch) {
    throw new ForbiddenError(
      'Sua família atual tem outros membros. Só é possível trocar quando você for o único membro.'
    )
  }
  if (context.hasItems && !confirm) {
    throw new ValidationError({
      confirm: 'Confirme que deseja descartar os itens da família atual.'
    })
  }

  await db.withTransaction(async (client) => {
    await usersRepo.setFamily(user.id, target.id, client)
    if (context.currentFamily) {
      await familiesRepo.remove(context.currentFamily.id, client)
    }
  })

  return target
}

module.exports = {
  generateInviteCode,
  createFamily,
  getOverview,
  renameFamily,
  rotateInviteCode,
  getJoinContext,
  joinByCode
}
