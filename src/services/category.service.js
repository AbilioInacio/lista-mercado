'use strict'

const categoriesRepo = require('../repositories/categories.repo')
const categoryModel = require('../models/category.model')
const { ValidationError, NotFoundError } = require('../models/errors')
const { isUuid } = require('../models/constants')

function familyIdOf(user) {
  if (!user || !user.familyId) {
    throw new NotFoundError('Você ainda não pertence a uma família.')
  }
  return user.familyId
}

async function listCategories(user) {
  return categoriesRepo.listByFamily(familyIdOf(user))
}

async function createCategory(user, input = {}) {
  const familyId = familyIdOf(user)
  const name = categoryModel.validateCategoryName(input.name)

  const existing = await categoriesRepo.findByName(familyId, name)
  if (existing) {
    throw new ValidationError({ name: 'Já existe uma categoria com esse nome.' })
  }

  try {
    return await categoriesRepo.create({ familyId, name })
  } catch (err) {
    if (err.code === '23505') {
      throw new ValidationError({ name: 'Já existe uma categoria com esse nome.' })
    }
    throw err
  }
}

async function renameCategory(user, id, input = {}) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Categoria não encontrada.')

  const category = await categoriesRepo.findById(id, familyId)
  if (!category) throw new NotFoundError('Categoria não encontrada.')

  const name = categoryModel.validateCategoryName(input.name)
  const existing = await categoriesRepo.findByName(familyId, name)

  if (existing && existing.id !== category.id) {
    throw new ValidationError({ name: 'Já existe uma categoria com esse nome.' })
  }

  try {
    const updated = await categoriesRepo.updateName(category.id, familyId, name)
    if (!updated) throw new NotFoundError('Categoria não encontrada.')
    return updated
  } catch (err) {
    if (err.code === '23505') {
      throw new ValidationError({ name: 'Já existe uma categoria com esse nome.' })
    }
    throw err
  }
}

/**
 * Remove a categoria sem apagar os itens: o FK usa ON DELETE SET NULL,
 * então eles passam para "Sem categoria". Devolve quantos itens foram afetados.
 */
async function removeCategory(user, id) {
  const familyId = familyIdOf(user)

  if (!isUuid(id)) throw new NotFoundError('Categoria não encontrada.')

  const category = await categoriesRepo.findById(id, familyId)
  if (!category) throw new NotFoundError('Categoria não encontrada.')

  const itemCount = await categoriesRepo.countItems(category.id, familyId)
  await categoriesRepo.remove(category.id, familyId)

  return { category, itemCount }
}

module.exports = {
  listCategories,
  createCategory,
  renameCategory,
  removeCategory
}
