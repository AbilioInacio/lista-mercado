# CONTEXT — src/public/

## Objetivo

Arquivos estáticos servidos pelo Express em `/`: CSS, JavaScript de interface e assets do PWA.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `css/app.css` | Estilos mobile-first: tokens, reset, container, cards, botões, tipografia, lista/grupos de item, filtros, categorias, compra (checklist, resumo, situação) e classes de prioridade |
| `js/app.js` | Confirmação leve de ações destrutivas via `data-confirm` (funciona sem JS) |
| `manifest.webmanifest` | (a criar no M5) nome, ícones, tema e `display: standalone` |
| `icons/` | (a criar no M5) ícones 192 e 512 px |
| `sw.js` | (a criar no M5, opcional) cache mínimo do shell |

## Convenções

- Sem framework CSS/JS no MVP.
- Cores de prioridade: `.priority-1` vermelho, `.priority-2` âmbar, `.priority-3` verde.
- CSS com variáveis em `:root`; classes em `kebab-case`.
- JS progressivo: os formulários funcionam sem JavaScript.
- Cache de 1h definido em `app.js`; ao alterar o CSS em produção, versionar a URL em vez de confiar no cache.

## Responsabilidades

- Nenhum segredo ou dado de negócio aqui.
- `app.css` é o único arquivo de estilo; evitar CSS inline nas views.

## Depende de / é usado por

- Servido por `express.static` em `app.js`.
- CSS referenciado por `views/partials/head.ejs`; JS por `views/partials/footer.ejs` com `defer`.

## Armadilhas

- O manifest exige HTTPS (ou localhost) para instalar como PWA.
- Caminhos são absolutos (`/css/app.css`); não usar caminho relativo nas views.
