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

  // ── M10: setinhas de quantidade ─────────────────────────
  const stepperStep = (unit) => (unit === 'kg' || unit === 'L' ? 0.1 : 1)

  const formatQuantity = (value) => {
    const text = String(value)
      .replace(/0+$/, '')
      .replace(/\.$/, '')
    return text.replace('.', ',')
  }

  const stepButtons = [...cartForm.querySelectorAll('[data-qty-step]')]

  stepButtons.forEach((button) => {
    button.hidden = false
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.qtyTarget)
      if (!input) return

      const direction = Number(button.dataset.qtyStep) || 1
      const step = stepperStep(button.dataset.qtyUnit)
      const current = Number(String(input.value).trim().replace(',', '.')) || 0
      const next = Math.min(
        99999,
        Math.max(0.001, Math.round((current + step * direction) * 1000) / 1000)
      )

      input.value = formatQuantity(next)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  })

  // ── M10: chips abrem o campo correspondente com foco ────
  cartForm.querySelectorAll('[data-cart-chip]').forEach((chip) => {
    chip.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()

      const item = chip.closest('.cart-item')
      if (!item) return

      const details = item.querySelector('details')
      if (details) details.open = true

      const target =
        chip.dataset.cartChip === 'price'
          ? item.querySelector('[data-cart-unit-price]')
          : item.querySelector('[data-cart-quantity]')

      if (target) target.focus()
    })
  })

  // O ✓ não deve abrir/fechar o item ao mesmo tempo em que envia.
  cartForm.querySelectorAll('[data-cart-quick]').forEach((button) => {
    button.addEventListener('click', (event) => event.stopPropagation())
  })

  // ── M10: guarda de saída com alterações não salvas ──────
  let dirty = false
  let pendingUrl = null

  const dialog = document.querySelector('#cart-leave-dialog')
  const nextInput = cartForm.querySelector('[data-cart-next]')

  const markDirty = () => {
    dirty = true
  }

  cartForm.addEventListener('input', markDirty)
  cartForm.addEventListener('change', markDirty)
  cartForm.addEventListener('submit', () => {
    dirty = false
  })

  const absolutePath = (url) => {
    try {
      const parsed = new URL(url, window.location.origin)
      if (parsed.origin !== window.location.origin) return null
      return parsed.pathname + parsed.search
    } catch {
      return null
    }
  }

  const leaveTo = (url) => {
    dirty = false
    window.location.href = url
  }

  const askBeforeLeaving = (url) => {
    if (!url) return

    if (!dialog || typeof dialog.showModal !== 'function') {
      if (window.confirm('Você tem alterações não salvas. Sair sem salvar?')) {
        leaveTo(url)
      }
      return
    }

    pendingUrl = url
    dialog.showModal()
  }

  document.addEventListener('click', (event) => {
    if (!dirty) return

    const link = event.target.closest('a')
    if (!link) return
    if (link.target === '_blank' || link.hasAttribute('download')) return

    const href = link.getAttribute('href')
    if (!href || href.startsWith('#')) return

    const path = absolutePath(link.href)
    if (!path) return

    event.preventDefault()
    askBeforeLeaving(link.href)
  })

  if (dialog) {
    dialog.querySelector('[data-leave-save]')?.addEventListener('click', () => {
      if (!nextInput || !pendingUrl) return

      const path = absolutePath(pendingUrl)
      if (!path) {
        dialog.close()
        return
      }

      nextInput.value = path
      dirty = false
      dialog.close()
      cartForm.submit()
    })

    dialog.querySelector('[data-leave-discard]')?.addEventListener('click', () => {
      const url = pendingUrl
      dialog.close()
      if (url) leaveTo(url)
    })

    dialog.querySelector('[data-leave-cancel]')?.addEventListener('click', () => {
      pendingUrl = null
      dialog.close()
    })

    dialog.addEventListener('close', () => {
      pendingUrl = null
    })
  }

  window.addEventListener('beforeunload', (event) => {
    if (!dirty) return
    event.preventDefault()
    event.returnValue = ''
  })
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
