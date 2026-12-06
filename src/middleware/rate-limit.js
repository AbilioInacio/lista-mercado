'use strict'

/**
 * Rate-limit em memória (uma instância).
 * Suficiente para o MVP; zera ao reiniciar e não compartilha entre réplicas.
 */
const buckets = new Map()
let lastSweep = Date.now()
const SWEEP_INTERVAL_MS = 60 * 1000

function sweep(now) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return
  lastSweep = now
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key)
  }
}

function buildKey(req, suffix = '') {
  const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'desconhecido'
  return `${ip}|${String(suffix || '').trim().toLowerCase()}`
}

function isBlocked(key, { max }) {
  const now = Date.now()
  sweep(now)

  const entry = buckets.get(key)
  if (!entry || entry.resetAt <= now) return false
  return entry.count >= max
}

function registerHit(key, { windowMs }) {
  const now = Date.now()
  const entry = buckets.get(key)

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return
  }

  entry.count += 1
}

function clear(key) {
  buckets.delete(key)
}

module.exports = { buildKey, isBlocked, registerHit, clear }
