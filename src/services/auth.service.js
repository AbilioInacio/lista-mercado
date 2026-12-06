'use strict'

const bcrypt = require('bcryptjs')

const env = require('../config/env')
const db = require('../db/pool')
const userModel = require('../models/user.model')
const familyModel = require('../models/family.model')
const usersRepo = require('../repositories/users.repo')
const familiesRepo = require('../repositories/families.repo')
const familyService = require('./family.service')
const { UnauthorizedError, ConflictError } = require('../models/errors')

const DUMMY_HASH = bcrypt.hashSync('senha-invalida-padrao', 12)

/**
 * Cria usuário + família (com categorias padrão) na mesma transação.
 */
async function register(input) {
  const data = userModel.validateRegistration(input)
  const passwordHash = await bcrypt.hash(data.password, env.bcryptRounds)

  try {
    return await db.withTransaction(async (client) => {
      const existing = await usersRepo.findByEmail(data.email, client)
      if (existing) {
        throw new ConflictError('Este e-mail já está cadastrado.', {
          email: 'Este e-mail já está cadastrado.'
        })
      }

      const family = await familyService.createFamily(
        familyModel.defaultFamilyName(data.name),
        null,
        client
      )

      const user = await usersRepo.create(
        {
          name: data.name,
          email: data.email,
          passwordHash,
          familyId: family.id
        },
        client
      )

      await familiesRepo.setCreatedBy(family.id, user.id, client)

      return { user, family }
    })
  } catch (err) {
    if (err.code === '23505') {
      if (err.constraint === 'users_email_lower') {
        throw new ConflictError('Este e-mail já está cadastrado.', {
          email: 'Este e-mail já está cadastrado.'
        })
      }
      throw new ConflictError('Não foi possível concluir o cadastro. Tente novamente.')
    }
    throw err
  }
}

async function login(input) {
  const { email, password } = userModel.validateLogin(input)
  const user = await usersRepo.findByEmail(email)
  const hash = user ? user.passwordHash : DUMMY_HASH
  const ok = await bcrypt.compare(password, hash)

  if (!user || !ok) {
    throw new UnauthorizedError('E-mail ou senha inválidos.')
  }

  return userModel.toPublic(user)
}

module.exports = { register, login }
