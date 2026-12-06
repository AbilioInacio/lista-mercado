'use strict'

/**
 * Calculadora simples de comparação A × B (M11).
 *
 * Roda no navegador (window.PriceCalculator) e é importável pelo `node:test`
 * (module.exports). Não conhece DOM, servidor nem banco: toda a matemática é
 * feita em inteiros (centavos e milésimos) para não usar float de domínio.
 */

;(function attachCalculator(global) {
  const UNIT_INFO = Object.freeze({
    kg: { group: 'mass', factor: 1000, displayFactor: 1000, baseLabel: 'kg' },
    g: { group: 'mass', factor: 1, displayFactor: 1000, baseLabel: 'kg' },
    L: { group: 'volume', factor: 1000, displayFactor: 1000, baseLabel: 'L' },
    ml: { group: 'volume', factor: 1, displayFactor: 1000, baseLabel: 'L' },
    m: { group: 'length', factor: 1000, displayFactor: 1000, baseLabel: 'm' },
    cm: { group: 'length', factor: 10, displayFactor: 1000, baseLabel: 'm' },
    un: { group: 'count', factor: 1, displayFactor: 1, baseLabel: 'un' },
    pct: { group: 'count', factor: 1, displayFactor: 1, baseLabel: 'un' }
  })

  const MIN_NORMALIZED_PER_BASE_MILLI_CENTS = 10000 // R$ 0,10 por unidade-base

  function stringValue(value) {
    return String(value === undefined || value === null ? '' : value)
  }

  /** Preço pt-BR ("9,90", "R$ 1.234,56") em centavos inteiros. */
  function parsePriceCents(value) {
    const cleaned = stringValue(value)
      .trim()
      .replace(/^R\$\s*/i, '')
      .replace(/\s+/g, '')

    if (cleaned === '') return null

    const normalized = cleaned.includes(',')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned

    if (!/^\d{1,6}(\.\d{1,2})?$/.test(normalized)) return null

    const [integerPart, decimalPart = ''] = normalized.split('.')
    return Number(integerPart) * 100 + Number(decimalPart.padEnd(2, '0'))
  }

  /** Quantidade ("30", "1,5", "0,001") em milésimos inteiros. */
  function parseQuantityMilli(value) {
    const normalized = stringValue(value).trim().replace(',', '.')

    if (!/^\d{1,5}(\.\d{1,3})?$/.test(normalized)) return null

    const [integerPart, decimalPart = ''] = normalized.split('.')
    const milli =
      Number(integerPart) * 1000 + Number(decimalPart.padEnd(3, '0').slice(0, 3))

    return milli > 0 ? milli : null
  }

  function formatCents(cents) {
    const sign = cents < 0 ? '-' : ''
    const absolute = Math.abs(cents)
    const integer = Math.floor(absolute / 100)
    const decimal = String(absolute % 100).padStart(2, '0')
    return `${sign}${integer},${decimal}`
  }

  function formatDecimalMilli(milli) {
    const integer = Math.floor(milli / 1000)
    const decimal = String(milli % 1000)
      .padStart(3, '0')
      .replace(/0+$/, '')
    return decimal ? `${integer},${decimal}` : String(integer)
  }

  /**
   * Normalizado em milésimos de centavo por unidade-base (kg/L/m/un).
   * Abaixo de R$ 0,10 por unidade-base, a exibição passa a ser por 100.
   */
  function formatNormalized(milliCents, baseLabel) {
    const perHundred = milliCents > 0 && milliCents < MIN_NORMALIZED_PER_BASE_MILLI_CENTS
    const cents = perHundred
      ? Math.round(milliCents / 10)
      : Math.round(milliCents / 1000)
    const suffix = perHundred ? `100 ${baseLabel}` : baseLabel

    return `R$ ${formatCents(cents)}/${suffix}`
  }

  function formatDifference(milliCents, baseLabel) {
    return formatNormalized(milliCents, baseLabel)
  }

  /**
   * Lê uma ficha. `count` vazio vale 1; preço, medida e unidade são
   * obrigatórios e a unidade define o grupo da comparação.
   */
  function calculateOffer(input = {}) {
    const priceCents = parsePriceCents(input.price)
    const measureMilli = parseQuantityMilli(input.measure)
    const countRaw = stringValue(input.count).trim()
    const countMilli = countRaw === '' ? 1000 : parseQuantityMilli(countRaw)
    const unit = stringValue(input.unit).trim()
    const info = UNIT_INFO[unit]

    if (priceCents === null || measureMilli === null || countMilli === null || !info) {
      return { valid: false }
    }

    const totalUnitMilli = Math.round((measureMilli * countMilli) / 1000)
    const baseMilli = totalUnitMilli * info.factor
    const displayMilli = Math.round(baseMilli / info.displayFactor)

    if (totalUnitMilli <= 0 || baseMilli <= 0 || displayMilli <= 0) {
      return { valid: false }
    }

    const normalizedMilliCents = Math.round(
      (priceCents * 1000 * 1000 * info.displayFactor) / baseMilli
    )

    return {
      valid: true,
      priceCents,
      measureMilli,
      countMilli,
      unit,
      group: info.group,
      baseLabel: info.baseLabel,
      totalUnitMilli,
      displayMilli,
      normalizedMilliCents,
      totalText: `${formatDecimalMilli(totalUnitMilli)} ${unit}`,
      normalizedText: formatNormalized(normalizedMilliCents, info.baseLabel)
    }
  }

  function neutralResult(status, message, offers) {
    return {
      status,
      winner: null,
      message,
      summaryText: '',
      normalizedLine: '',
      differenceText: '',
      economyText: '',
      offers
    }
  }

  /**
   * Compara as duas fichas e devolve textos prontos para a view.
   * Estados: incomplete, mixed, tie e ok. Só `ok` tem vencedor.
   */
  function calculate(inputA = {}, inputB = {}) {
    const offerA = calculateOffer(inputA)
    const offerB = calculateOffer(inputB)
    const offers = {
      A: offerA.valid ? offerA : null,
      B: offerB.valid ? offerB : null
    }

    if (!offerA.valid || !offerB.valid) {
      return neutralResult(
        'incomplete',
        'Preencha preço, medida e unidade nos dois lados para comparar.',
        offers
      )
    }

    if (offerA.group !== offerB.group) {
      return neutralResult(
        'mixed',
        'Use a mesma base nos dois lados: massa, volume, comprimento ou contagem.',
        offers
      )
    }

    const baseLabel = offerA.baseLabel
    const normalizedLine =
      `A: ${offerA.normalizedText} · B: ${offerB.normalizedText}`
    const differenceMilliCents = Math.abs(
      offerA.normalizedMilliCents - offerB.normalizedMilliCents
    )

    if (differenceMilliCents === 0) {
      return {
        status: 'tie',
        winner: null,
        message: '',
        summaryText: 'Mesmo preço por unidade',
        normalizedLine,
        differenceText: 'Sem diferença por unidade.',
        economyText: 'Nenhuma economia: os dois custam o mesmo por unidade.',
        offers
      }
    }

    const winner =
      offerA.normalizedMilliCents < offerB.normalizedMilliCents ? 'A' : 'B'
    const cheaper = winner === 'A' ? offerA : offerB
    const expensive = winner === 'A' ? offerB : offerA
    const referenceMilli = Math.max(offerA.displayMilli, offerB.displayMilli)
    const cheaperCostCents = Math.round(
      (cheaper.priceCents * referenceMilli) / cheaper.displayMilli
    )
    const expensiveCostCents = Math.round(
      (expensive.priceCents * referenceMilli) / expensive.displayMilli
    )
    const economyCents = Math.abs(expensiveCostCents - cheaperCostCents)
    const referenceText = `${formatDecimalMilli(referenceMilli)} ${baseLabel}`
    const economyText =
      economyCents === 0
        ? `Para os mesmos ${referenceText}, a diferença é menor que R$ 0,01.`
        : `Para os mesmos ${referenceText}, ${winner} custaria R$ ${formatCents(
            cheaperCostCents
          )} — economia de R$ ${formatCents(economyCents)}.`

    return {
      status: 'ok',
      winner,
      message: '',
      summaryText: `Produto ${winner} é mais barato`,
      normalizedLine,
      referenceText,
      differenceText: `Diferença de ${formatDifference(
        differenceMilliCents,
        baseLabel
      )}.`,
      economyText,
      offers
    }
  }

  const api = {
    UNIT_INFO,
    parsePriceCents,
    parseQuantityMilli,
    formatCents,
    formatDecimalMilli,
    formatNormalized,
    calculateOffer,
    calculate
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api
  }

  if (global) {
    global.PriceCalculator = api
  }

  if (typeof document === 'undefined') return

  function initCalculator(root) {
    const cards = {
      A: root.querySelector('[data-offer="A"]'),
      B: root.querySelector('[data-offer="B"]')
    }
    const resultBox = root.querySelector('[data-calculator-result]')

    if (!cards.A || !cards.B || !resultBox) return

    const fieldsOf = (side) => ({
      price: cards[side].querySelector('[data-offer-price]'),
      measure: cards[side].querySelector('[data-offer-measure]'),
      unit: cards[side].querySelector('[data-offer-unit]'),
      count: cards[side].querySelector('[data-offer-count]')
    })

    const valuesOf = (side) => {
      const fields = fieldsOf(side)
      return {
        price: fields.price ? fields.price.value : '',
        measure: fields.measure ? fields.measure.value : '',
        unit: fields.unit ? fields.unit.value : '',
        count: fields.count ? fields.count.value : ''
      }
    }

    const setText = (selector, text) => {
      const node = resultBox.querySelector(selector)
      if (node) node.textContent = text || ''
    }

    const highlight = (winner) => {
      ;['A', 'B'].forEach((side) => {
        const card = cards[side]
        const isWinner = winner === side
        const badge = card.querySelector('[data-cheapest-badge]')

        card.classList.toggle('is-cheapest', isWinner)
        if (badge) badge.hidden = !isWinner
      })
    }

    const sync = () => {
      const result = calculate(valuesOf('A'), valuesOf('B'))

      setText('[data-result-summary]', result.summaryText || result.message)
      setText('[data-result-normalized]', result.normalizedLine)
      setText('[data-result-difference]', result.differenceText)
      setText('[data-result-economy]', result.economyText)

      ;['A', 'B'].forEach((side) => {
        const totalNode = cards[side].querySelector('[data-offer-total]')
        const normalizedNode = cards[side].querySelector('[data-offer-result]')
        const offer = result.offers[side]

        if (totalNode) totalNode.textContent = offer ? offer.totalText : ''
        if (normalizedNode) normalizedNode.textContent = offer ? offer.normalizedText : ''
      })

      highlight(result.status === 'ok' ? result.winner : null)
      resultBox.dataset.state = result.status
    }

    root.addEventListener('input', sync)
    root.addEventListener('change', sync)
    sync()
  }

  const root = document.querySelector('[data-calculator]')
  if (!root) return

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initCalculator(root))
  } else {
    initCalculator(root)
  }
})(typeof window !== 'undefined' ? window : null)
