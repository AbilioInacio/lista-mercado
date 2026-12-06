'use strict'

const express = require('express')

const router = express.Router()

const THEMES = new Set(['auto', 'light', 'dark'])

/**
 * Só aceita caminho interno para evitar open redirect.
 * Ex.: "/historico/abc" pode; "//evil.com", "https://..." e "/\evil" não.
 */
function safeReturnTo(value) {
  const path = typeof value === 'string' ? value.trim() : ''
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return '/'
  return path
}

router.post('/tema', (req, res) => {
  const theme = THEMES.has(req.body.theme) ? req.body.theme : 'auto'

  if (req.session) req.session.theme = theme

  return res.redirect(safeReturnTo(req.body.returnTo))
})

module.exports = router
