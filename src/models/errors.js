'use strict'

class AppError extends Error {
  constructor(message, { status = 500, code = 'APP_ERROR', fieldErrors = null } = {}) {
    super(message)
    this.name = new.target.name
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

class ValidationError extends AppError {
  constructor(fieldErrors, message = 'Verifique os campos destacados.') {
    super(message, { status: 400, code: 'VALIDATION', fieldErrors })
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Faça login para continuar.') {
    super(message, { status: 401, code: 'UNAUTHORIZED' })
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Você não tem acesso a este recurso.') {
    super(message, { status: 403, code: 'FORBIDDEN' })
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Recurso não encontrado.') {
    super(message, { status: 404, code: 'NOT_FOUND' })
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflito ao salvar os dados.', fieldErrors = null) {
    super(message, { status: 409, code: 'CONFLICT', fieldErrors })
  }
}

class TooManyRequestsError extends AppError {
  constructor(message = 'Muitas tentativas. Tente novamente em alguns minutos.') {
    super(message, { status: 429, code: 'RATE_LIMIT' })
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  TooManyRequestsError
}
