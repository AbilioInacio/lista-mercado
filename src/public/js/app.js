'use strict'

// Confirmação leve para ações destrutivas. Sem JS, o formulário continua funcionando.
document.addEventListener('submit', (event) => {
  const form = event.target
  if (!(form instanceof HTMLFormElement)) return

  const message = form.getAttribute('data-confirm')
  if (message && !window.confirm(message)) {
    event.preventDefault()
  }
})

// PWA instalável: registra o service worker mínimo (sem cache offline).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sem service worker o app continua funcionando normalmente.
    })
  })
}
