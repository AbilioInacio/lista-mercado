'use strict'

// Service worker mínimo de instalação.
// O MVP exige rede (ver PLANO.md): nada é servido do cache, então CSS e
// dados nunca ficam velhos. O fetch handler existe para o app ser instalável.

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', () => {
  // Sem respondWith: o navegador segue o fluxo normal de rede.
})
