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

// Carrinho: totais ao vivo (progressivo). Sem JS, o servidor mostra o último salvo.
const cartForm = document.querySelector('[data-cart-form]')

if (cartForm) {
  const money = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

  const parseMoneyCents = (raw) => {
    const cleaned = String(raw || '')
      .trim()
      .replace(/^R\$\s*/i, '')
      .replace(/\s+/g, '')

    if (!cleaned) return null

    const normalized = cleaned.includes(',')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned

    if (!/^\d{1,6}(\.\d{1,2})?$/.test(normalized)) return null

    const [integerPart, decimalPart = ''] = normalized.split('.')
    return Number(integerPart) * 100 + Number(decimalPart.padEnd(2, '0'))
  }

  const parseQuantityMilli = (raw) => {
    const normalized = String(raw || '').trim().replace(',', '.')
    if (!/^\d{1,5}(\.\d{1,3})?$/.test(normalized)) return null

    const [integerPart, decimalPart = ''] = normalized.split('.')
    return Number(integerPart) * 1000 + Number(decimalPart.padEnd(3, '0').slice(0, 3))
  }

  const formatBRL = (cents) => `R$ ${money.format((cents || 0) / 100)}`

  const syncItem = (item) => {
    const quantityInput = item.querySelector('[data-cart-quantity]')
    const unitPriceInput = item.querySelector('[data-cart-unit-price]')
    const badge = item.querySelector('[data-cart-badge]')
    const quantityText = item.querySelector('[data-cart-quantity-text]')
    const totals = item.querySelectorAll('[data-line-total]')

    const milli = parseQuantityMilli(quantityInput ? quantityInput.value : '')
    const unitCents = parseMoneyCents(unitPriceInput ? unitPriceInput.value : '')
    const lineCents =
      milli === null || unitCents === null ? null : Math.round((unitCents * milli) / 1000)

    totals.forEach((node) => {
      node.textContent = formatBRL(lineCents)
    })

    if (quantityText && quantityInput) {
      quantityText.textContent = quantityInput.value.trim() || quantityText.textContent
    }

    if (badge) {
      const checked = item.querySelector('[data-cart-bought]:checked')
      const value = checked ? checked.value : ''
      badge.classList.remove(
        'situation-bought',
        'situation-not-bought',
        'situation-unmarked'
      )

      if (value === 'true') {
        badge.classList.add('situation-bought')
        badge.textContent = 'No carrinho'
      } else if (value === 'false') {
        badge.classList.add('situation-not-bought')
        badge.textContent = 'Não peguei'
      } else {
        badge.classList.add('situation-unmarked')
        badge.textContent = 'A decidir'
      }
    }

    return lineCents
  }

  const syncCart = () => {
    let selectedCount = 0
    let totalCents = 0

    cartForm.querySelectorAll('.cart-item').forEach((item) => {
      const lineCents = syncItem(item)
      const checked = item.querySelector('[data-cart-bought]:checked')

      if (checked && checked.value === 'true') {
        selectedCount += 1
        if (lineCents !== null) totalCents += lineCents
      }
    })

    const countNode = document.querySelector('[data-cart-selected-count]')
    const totalNode = document.querySelector('[data-cart-total]')
    if (countNode) countNode.textContent = String(selectedCount)
    if (totalNode) totalNode.textContent = formatBRL(totalCents)
  }

  cartForm.addEventListener('input', syncCart)
  cartForm.addEventListener('change', syncCart)
  cartForm.addEventListener(
    'invalid',
    (event) => {
      const details = event.target.closest('details')
      if (details) details.open = true
    },
    true
  )

  syncCart()
}

// Comparador: adiciona/remove ofertas até o limite de seis (progressivo).
const comparisonForm = document.querySelector('[data-comparison-form]')

if (comparisonForm) {
  const rows = [...comparisonForm.querySelectorAll('[data-comparison-row]')]
  const addButton = comparisonForm.querySelector('[data-add-offer]')

  const syncOfferButtons = () => {
    if (addButton) addButton.hidden = !rows.some((row) => row.hidden)
  }

  if (addButton) {
    addButton.addEventListener('click', () => {
      const next = rows.find((row) => row.hidden)
      if (!next) return

      next.hidden = false
      const firstField = next.querySelector('input, select')
      if (firstField) firstField.focus()
      syncOfferButtons()
    })
  }

  rows.forEach((row) => {
    const removeButton = row.querySelector('[data-remove-offer]')
    if (!removeButton) return

    removeButton.addEventListener('click', () => {
      row.hidden = true
      row.querySelectorAll('input, select').forEach((field) => {
        if (field.tagName === 'SELECT') field.selectedIndex = 0
        else field.value = ''
      })
      syncOfferButtons()
    })
  })

  syncOfferButtons()
}

// PWA instalável: registra o service worker mínimo (sem cache offline).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sem service worker o app continua funcionando normalmente.
    })
  })
}
