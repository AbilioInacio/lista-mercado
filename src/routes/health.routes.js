'use strict'

const express = require('express')
const db = require('../db/pool')

const router = express.Router()

router.get('/health', async (req, res) => {
  try {
    await db.ping()
    res.status(200).json({
      status: 'ok',
      db: 'ok',
      uptime: Number(process.uptime().toFixed(1))
    })
  } catch (err) {
    console.error('[health] banco indisponível:', err.message)
    res.status(503).json({
      status: 'degraded',
      db: 'error'
    })
  }
})

module.exports = router
