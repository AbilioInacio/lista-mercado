#!/usr/bin/env node
/**
 * Valida o contraste WCAG AA da paleta em references/palette.md.
 * Uso: node skills/frontend-mobile-first/references/contrast-check.mjs
 */

const PAIRS = [
  ['tinta/areia', '#18221C', '#FBF8F1'],
  ['muted/areia', '#56655C', '#FBF8F1'],
  ['folha/areia', '#1F6B4A', '#FBF8F1'],
  ['branco/folha', '#FFFFFF', '#1F6B4A'],
  ['branco/terracota', '#FFFFFF', '#B84A1F'],
  ['terracota escura/areia', '#9C3B17', '#FBF8F1'],
  ['aviso/fundo de aviso', '#7A5300', '#FFF6DA'],
  ['perigo/fundo de perigo', '#A12424', '#FCECEA'],
  ['sucesso/fundo de sucesso', '#1B6B45', '#E6F4EA'],
  ['tinta/folha clara', '#18221C', '#DCEFE4'],
  ['tinta/terracota clara', '#18221C', '#F8E4D8'],
  ['escuro: texto/fundo', '#F2F0E9', '#0E1712'],
  ['escuro: texto/superfície', '#F2F0E9', '#1B241E'],
  ['escuro: muted/fundo', '#A9B5AC', '#0E1712'],
  ['escuro: muted/superfície', '#A9B5AC', '#1B241E'],
  ['escuro: primária/fundo', '#6FC79B', '#0E1712'],
  ['escuro: on-primary/primária', '#0C1F16', '#6FC79B'],
  ['escuro: accent/fundo', '#E8895F', '#0E1712'],
  ['escuro: perigo/fundo', '#F08A82', '#2A1514'],
  ['escuro: aviso/fundo', '#E3B341', '#2A2410'],
  ['escuro: sucesso/fundo', '#7BD3A4', '#12251A'],
  ['escuro: texto/borda', '#F2F0E9', '#34443A']
]

function luminance(hex) {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)
  )
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

function contrast(a, b) {
  const first = luminance(a)
  const second = luminance(b)
  const [light, dark] = first > second ? [first, second] : [second, first]
  return (light + 0.05) / (dark + 0.05)
}

let failed = false

for (const [label, foreground, background] of PAIRS) {
  const ratio = contrast(foreground, background)
  const ok = ratio >= 4.5
  if (!ok) failed = true
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}: ${ratio.toFixed(2)}:1`)
}

process.exit(failed ? 1 : 0)
