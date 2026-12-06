# CONTEXT — src/public/

## Objetivo

Arquivos estáticos servidos pelo Express em `/`: CSS, JavaScript de interface e assets do PWA. As subpastas `css/`, `js/` e `img/` têm `CONTEXT.md` próprio; aqui fica a visão da camada.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `css/app.css` | Design system mobile-first: paleta base + tokens semânticos, temas claro/escuro, topbar com menu hambúrguer, cards, botões, formulários, tile de adicionar item, filtros com selects próprios, listas, carrinho compacto (chips, setinhas, filtros retráteis e diálogo de saída) com rodapé fixo, calculadora A × B (fichas, destaque e resultado), compra, histórico, preços, acessibilidade e responsivo (320–1280) |
| `js/app.js` | Confirmação de ações destrutivas, fechamento do menu mobile (fora/Esc), totais ao vivo do carrinho (linha, total previsto e selo de situação), setinhas de quantidade por unidade, chips que abrem/focam o campo, ✓ sem fechar o item, guarda de saída com alterações não salvas (`<dialog>` + `beforeunload`), autocomplete de produto com marca/embalagem/último preço e revelação condicional de embalagem/mercado; registro do service worker |
| `js/calculator.js` | Calculadora A × B: parse pt-BR, normalização por kg/L/m/un, diferença, economia no mesmo tamanho, empate/base mista e destaque ao vivo do cartão mais barato; módulo puro com guard `module.exports` para o `node:test` |
| `manifest.webmanifest` | Nome, idioma, tema `#1f6b4a`, fundo `#fbf8f1`, `display: standalone` e ícones 192/512 (qualquer e maskable) |
| `img/icon.svg` | Fonte vetorial do ícone (sacola de compras) na cor da marca |
| `img/icon-192.png` | Ícone 192×192 para o manifest e apple-touch-icon |
| `img/icon-512.png` | Ícone 512×512 para o manifest |
| `img/icon-maskable-512.png` | Ícone 512×512 maskable, com sacola em 80% (safe zone) |
| `sw.js` | Service worker mínimo de instalação: `skipWaiting`, `clients.claim` e fetch sem cache (o MVP exige rede) |

## Convenções

- Sem framework CSS/JS no MVP.
- Paleta **Mercado da Família**: base (leaf/clay/sand) → tokens semânticos (`--color-*`) → componentes. Nenhum hex fora de `:root`.
- Temas **auto/light/dark** via `data-theme` no `<html>`; o escuro só redefine tokens semânticos. Preferência na sessão (`POST /tema`).
- Contraste dos 22 pares (claro + escuro) verificado em WCAG AA; revalidar com `skills/frontend-mobile-first/references/contrast-check.mjs`.
- Foco visível usa `:focus-visible` com `--color-focus`; não remover sem substituir.
- CSS com variáveis em `:root`; classes em `kebab-case`; breakpoints 480/640/900/1024.
- JS progressivo: os formulários, o seletor de tema e o carrinho funcionam sem JavaScript; com JS, o carrinho atualiza total da linha, total previsto e selo de situação ao digitar.
- A calculadora é a exceção assumida: sem JS as fichas aparecem, mas o cálculo não roda; o `<noscript>` avisa. Com JS, o cálculo é local e nada é enviado ao servidor.
- No cadastro de produto, o `<datalist>` do servidor é o fallback sem JS; com JS, `app.js` consulta `/itens/sugestoes` (debounce de 250 ms) e preenche marca/embalagem/último preço. O datalist é removido só depois que o JS inicia.
- O JS esconde `data-package-fields` quando “É embalagem” está desmarcado e `data-price-market` quando o preço está vazio; sem JS, os dois ficam visíveis e funcionam.
- No carrinho, os totais são calculados em centavos inteiros no JS (sem float) e formatados com `Intl.NumberFormat('pt-BR')`.
- As setinhas de quantidade só aparecem com JS (`hidden` removido no boot); o passo é `0,1` para `kg`/`L` e `1` para as demais unidades, com limite `0,001`–`99.999`.
- O diálogo de saída só abre com alteração real; `beforeunload` cobre recarregar/fechar/voltar. O “Salvar e sair” reaproveita o form do lote e envia `next`.
- Sem JS, os chips e o ✓ continuam funcionando como links/submit normais do formulário.
- Na calculadora, `calculator.js` usa inteiros (centavos e milésimos), exibe por 100 unidades-base quando o preço fica abaixo de R$ 0,10 e só destaca o vencedor com os dois lados válidos e a mesma base.
- Cache: em desenvolvimento `express.static` responde com `maxAge: 0`; em produção, 1h. O CSS/JS usam `?v=` na URL para invalidar cache após mudanças.

## Responsabilidades

- Nenhum segredo ou dado de negócio aqui.
- `app.css` é o único arquivo de estilo; evitar CSS inline nas views.

## Depende de / é usado por

- Servido por `express.static` em `app.js`.
- CSS referenciado por `views/partials/head.ejs`; `js/app.js` por `views/partials/footer.ejs` e `js/calculator.js` pela própria view de comparação, ambos com `defer`.

## Armadilhas

- O manifest exige HTTPS (ou localhost) para instalar como PWA.
- Os PNGs são gerados a partir de `img/icon.svg` (script único via System.Drawing) e versionados; não editar os PNGs à mão.
- O service worker não faz cache: não adicionar cache sem revisar o requisito de rede do MVP.
- Caminhos são absolutos (`/css/app.css`); não usar caminho relativo nas views.
