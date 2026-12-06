# Checklist de interface — adaptado para EJS + CSS puro

> Fonte: **Vercel Labs — Web Interface Guidelines**
> (https://github.com/vercel-labs/web-interface-guidelines, commit `434b7f9`), MIT.
> Adaptado em 2026-12-06 para o MVP SSR: React/Next.js removidos; regras de CSP,
> formulários server-side, BRL e estados do projeto adicionadas. Ver `NOTICE.md`.

Registre achados como `arquivo:linha — problema`.

## Acessibilidade

- [ ] Botões só de ícone têm `aria-label`.
- [ ] Todo campo tem `<label>` associado.
- [ ] Ações usam `<button>`; navegação usa `<a>`.
- [ ] Imagens têm `alt` (ou `alt=""` se decorativas).
- [ ] Ícones decorativos têm `aria-hidden="true"`.
- [ ] Mensagens assíncronas (flash/validação) usam `aria-live="polite"` ou `role="status"`.
- [ ] HTML semântico antes de ARIA.
- [ ] Headings em hierarquia; skip link para `#conteudo`.
- [ ] `scroll-margin-top` em âncoras de heading.
- [ ] Situação (comprado/visto/pendente) tem texto além da cor.

## Foco e teclado

- [ ] Todo elemento interativo tem foco visível (`:focus-visible`).
- [ ] Nunca `outline: none` sem substituto.
- [ ] Header/footer sticky não cobrem o elemento focado.
- [ ] Fluxo completo funciona só com Tab/Shift+Tab/Enter/Espaço.
- [ ] Ordem de tabulação segue a ordem visual.

## Formulários

- [ ] `autocomplete` e `name` significativos.
- [ ] `type` e `inputmode` corretos (email, decimal etc.).
- [ ] Colar nunca é bloqueado.
- [ ] Checkbox/radio: label e controle formam um único alvo.
- [ ] Erro junto ao campo; foco no primeiro erro ao enviar.
- [ ] Placeholder termina com `…` e mostra exemplo.
- [ ] Campos de 16 px no mobile (evita zoom no iOS).
- [ ] Botão de envio habilitado até o início da requisição.
- [ ] Em formulários destrutivos, confirmação (`data-confirm`) funciona sem JS.

## Animação e movimento

- [ ] `prefers-reduced-motion` respeitado.
- [ ] Só `transform`/`opacity` animados.
- [ ] Nunca `transition: all`.
- [ ] SVG: transformar `<g>` com `transform-box: fill-box`.
- [ ] Nada pisca ou se move sem controle.

## Tipografia e conteúdo

- [ ] `…` em vez de `...`.
- [ ] Aspas tipográficas quando fizer sentido.
- [ ] Números comparáveis com `font-variant-numeric: tabular-nums`.
- [ ] `text-wrap: balance` em títulos.
- [ ] Textos longos quebram linha (`overflow-wrap: anywhere` em conteúdo do usuário).
- [ ] Estados vazios sempre com próxima ação.
- [ ] Títulos de página precisos.

## Imagens e performance

- [ ] `<img>` com `width`/`height` explícitos.
- [ ] Imagens abaixo da dobra com `loading="lazy"`.
- [ ] Listas muito longas consideram `content-visibility: auto`/paginação.
- [ ] Sem leitura de layout no meio de render.
- [ ] Sem biblioteca nova sem aprovação.

## Navegação e estado

- [ ] Filtros e estado importante refletidos na URL.
- [ ] Links são links (abrem em nova aba com Ctrl/Cmd+clique).
- [ ] Ação destrutiva tem confirmação ou desfazer.
- [ ] `aria-current="page"` na seção atual do nav.
- [ ] Sem becos sem saída: toda tela tem retorno ou próxima ação.

## Toque e safe areas

- [ ] `touch-action: manipulation` em controles.
- [ ] Alvos de toque ≥ 44 px no mobile.
- [ ] `env(safe-area-inset-*)` em layouts full-bleed.
- [ ] Sem scroll horizontal entre 320 e 1280 px.
- [ ] `overscroll-behavior` intencional em overlays.
- [ ] Autofocus só com justificativa (evitar no mobile).

## Tema e locale

- [ ] `<meta name="theme-color">` combina com o fundo.
- [ ] `color-scheme` definido se houver tema escuro.
- [ ] `<select>` nativo com `background-color` e `color` explícitos.
- [ ] Datas com `Intl.DateTimeFormat`; dinheiro com `Intl.NumberFormat`/formatação BRL.
- [ ] Idioma em `lang="pt-BR"`.
- [ ] Nomes/códigos com `translate="no"` quando necessário.

## Anti-patterns (sinalizar sempre)

- [ ] `user-scalable=no` ou `maximum-scale=1`.
- [ ] `onPaste` bloqueando colar.
- [ ] `transition: all`.
- [ ] `outline: none` sem foco substituto.
- [ ] Navegação em `<div>`/`<span>` clicável.
- [ ] Imagem sem dimensões.
- [ ] Campo sem label.
- [ ] Botão de ícone sem `aria-label`.
- [ ] Data/número hardcoded sem `Intl`.
- [ ] `autoFocus` sem justificativa.
- [ ] Gesto sem alternativa de toque/teclado.

## Específico deste projeto

- [ ] Nenhum script inline (CSP `script-src 'self'`).
- [ ] Dinheiro tratado como string/centavos; sem `float`.
- [ ] Consultas sempre escopadas por `family_id` (não é UI, mas afeta estados de erro).
- [ ] Mensagens de erro orientam a correção, não só o problema.
- [ ] Formulários continuam funcionando com JS desligado.
