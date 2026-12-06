# CONTEXT — src/public/

## Objetivo

Arquivos estáticos servidos pelo Express em `/`: CSS, JavaScript de interface e assets do PWA.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `css/app.css` | Estilos mobile-first: tokens, reset, container, cards, botões, tipografia, lista/grupos de item, filtros, categorias, compra (checklist, resumo, situação), histórico, preços e acessibilidade (skip link, foco visível, alvos de 44px e item atual do nav) |
| `js/app.js` | Confirmação leve de ações destrutivas via `data-confirm` e registro do service worker (funciona sem JS) |
| `manifest.webmanifest` | Nome, idioma, tema, `display: standalone` e ícones 192/512 (qualquer e maskable) |
| `img/icon.svg` | Fonte vetorial do ícone (sacola de compras) |
| `img/icon-192.png` | Ícone 192×192 para o manifest e apple-touch-icon |
| `img/icon-512.png` | Ícone 512×512 para o manifest |
| `img/icon-maskable-512.png` | Ícone 512×512 maskable, com sacola em 80% (safe zone) |
| `sw.js` | Service worker mínimo de instalação: `skipWaiting`, `clients.claim` e fetch sem cache (o MVP exige rede) |

## Convenções

- Sem framework CSS/JS no MVP.
- Cores de prioridade: `.priority-1` vermelho, `.priority-2` âmbar, `.priority-3` verde.
- Contraste dos pares de tokens verificado em WCAG AA (>= 4.5:1 para texto normal); manter ao trocar cores.
- Foco visível usa `:focus-visible` com contorno `--ink`; não remover sem substituir.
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
- Os PNGs são gerados a partir de `img/icon.svg` (script único via System.Drawing) e versionados; não editar os PNGs à mão.
- O service worker não faz cache: não adicionar cache sem revisar o requisito de rede do MVP.
- Caminhos são absolutos (`/css/app.css`); não usar caminho relativo nas views.
