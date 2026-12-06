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

// Menu mobile: fecha ao clicar fora ou pressionar Esc (progressivo).
const menu = document.querySelector('.menu')
if (menu) {
  const menuToggle = menu.querySelector('summary')

  const syncMenuLabel = () => {
    if (menuToggle) menuToggle.setAttribute('aria-label', menu.open ? 'Fechar menu' : 'Abrir menu')
  }

  menu.addEventListener('toggle', syncMenuLabel)
  syncMenuLabel()

  document.addEventListener('click', (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false
      if (menuToggle) menuToggle.focus()
    }
  })
}

// PWA instalável: registra o service worker mínimo (sem cache offline).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sem service worker o app continua funcionando normalmente.
    })
  })
}
