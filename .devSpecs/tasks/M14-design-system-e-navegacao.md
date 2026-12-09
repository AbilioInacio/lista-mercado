# M14 — Design system 2.0 e navegação

| Campo | Valor |
| --- | --- |
| Fase | M14 |
| Status | 🔄 Em andamento (plano aprovado; implementação não iniciada) |
| Responsável | Agente |
| Atualizado em | 2026-12-09 |
| Painel | [status.md](../status.md) |
| Depende de | M13 e INFRA-2 concluídos; MVP fechado |

## Objetivo

Criar a base visual e a casca de navegação do redesign 2.0, **sem mudar regras de negócio**, para que as fases seguintes (lista/carrinho, preços/histórico e conta/estados) trabalhem sobre tokens, componentes e hierarquia consistentes.

## Diagnóstico de partida

Inspeção feita em 2026-12-09 com a conta demo, nos temas claro e escuro, em largura de 1000 px, além da leitura estática de views, CSS e JS.

| Achado | Evidência |
| --- | --- |
| Navegação com 6 links + Sair e sem “Comparar” | `src/views/partials/nav.ejs` |
| Ações do item empilhadas no desktop | `src/public/css/app.css:2558` (`.item-actions` em coluna ≥640 px) |
| Filtros da lista sempre abertos, ao contrário do carrinho | `src/views/items/index.ejs:78` × `src/views/purchases/cart.ejs:118` |
| Excesso de cards com borda + sombra e layout de uma coluna no desktop | `src/public/css/app.css:668` e `:2631` |
| Metadados entre 0,7 e 0,8 rem | `src/public/css/app.css:1101`, `:1066`, `:1076` |
| CSS monolítico com blocos M6–M13 anexados e estilos mortos da compra antiga | `src/public/css/app.css` (2.650 linhas) |

## Escopo

**Entra**

- Auditoria formal em 320, 360, 768 e 1280 px e inventário de componentes/estados.
- Tokens v2: escala tipográfica, espaçamento, raios, elevação, densidade e tokens semânticos.
- Shell: topbar com contexto da família, agrupamento da navegação, “Comparar” no menu, menu de usuário/Sair e estado ativo.
- Layout base: medida de leitura, grid utilitário e preparação para sidebar em ≥1024 px.
- Componentes: botões, campos, selects, chips, badges, listas, tabelas, estados vazios, alertas e diálogos.
- Limpeza e organização do CSS, com remoção de estilos mortos e bump do `?v=`.

**Não entra**

- Alterações de schema, rotas ou regras de negócio.
- Novas features (adicionar direto ao carrinho, offline, notificações).
- Dependências novas, framework ou build step.
- Reescrita do JS em módulos; apenas ajustes necessários para o shell.

## Decisões propostas

> Estas decisões foram recomendadas no plano e ficam confirmadas na M14-1 antes de codar.

- Manter a paleta **“Mercado da Família”** e refiná-la, em vez de trocar a identidade.
- Usar **CSS puro** e **EJS**; nenhuma dependência nova.
- Ícones, se necessários, em **SVG inline** (compatível com a CSP), nunca por CDN.
- “Comparar” passa a ser uma entrada visível na navegação.
- “Categorias” e “Família” podem ser agrupadas em “Mais” no desktop; no mobile continuam no menu.
- A casca não altera o comportamento dos formulários; tudo continua funcionando sem JS.

## Subtarefas

- [ ] **M14-1 — Auditoria formal e inventário**
  - medir as 8+ telas em 320, 360, 768 e 1280 px (ou por largura forçada, se o navegador não redimensionar);
  - catalogar componentes, estados (vazio, erro, sucesso), textos e alvos de toque;
  - confirmar as decisões propostas e registrar eventuais ajustes neste arquivo.
- [ ] **M14-2 — Tokens v2**
  - escala tipográfica com mínimo de 13 px para metadados e 16 px para corpo/campos;
  - espaçamento, raios, elevação e densidade em tokens;
  - reduzir sombras e padronizar superfícies/bordas;
  - manter os temas claro/escuro/auto e validar contraste.
- [ ] **M14-3 — Shell e navegação**
  - topbar com nome da família e hierarquia de links;
  - “Comparar” visível; agrupamento de links secundários;
  - menu mobile organizado, `aria-current` e foco;
  - preparar grid/sidebar para as fases seguintes.
- [ ] **M14-4 — Componentes e layout**
  - botões (primário, secundário, ghost, perigo);
  - campos/selects/fieldsets e estados de erro;
  - chips, badges, listas, tabelas e estados vazios;
  - card só para módulos interativos; seções com divisores para conteúdo.
- [ ] **M14-5 — Limpeza, validação, docs e commit**
  - remover CSS morto e organizar o arquivo por camadas;
  - validar teclado, contraste, 320–1280 px e fluxos completos;
  - `npm test`, screenshots das telas principais;
  - atualizar `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md` e commit.

## Arquivos afetados

- `src/public/css/app.css`
- `src/views/partials/nav.ejs`, `head.ejs`, `footer.ejs`, `theme-switcher.ejs`
- `src/views/items/*.ejs`, `categories/index.ejs`, `family/*.ejs`, `history/*.ejs`, `purchases/*.ejs`, `auth/*.ejs`, `errors/*.ejs`, `comparison/index.ejs`
- `src/public/js/app.js` (somente o necessário para o shell)
- `skills/frontend-mobile-first/references/*` (checklist/paleta, se houver ajuste)
- Documentação: `src/views/CONTEXT.md`, `src/public/css/CONTEXT.md`, `src/public/js/CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `.devSpecs/status.md`, `.devSpecs/history.md`

## Critérios de aceite

- [ ] Nenhuma mudança de regra de negócio, schema ou rota.
- [ ] Navegação inclui “Comparar” e mantém `aria-current` correto.
- [ ] Nenhuma tela com overflow horizontal em 320, 360, 768 e 1280 px.
- [ ] Tokens centralizados; nenhum hex hardcoded fora dos tokens.
- [ ] Metadados com pelo menos 13 px e campos com 16 px.
- [ ] Contraste AA nos temas claro e escuro.
- [ ] Fluxo completo funciona com teclado e sem JS.
- [ ] `npm test` verde e PWA/manifest/ícones intactos.
- [ ] CSS organizado e sem estilos mortos conhecidos.

## Testes

- **Manual:** todas as telas em 320/360/768/1280, teclado, tema claro/escuro e zoom.
- **Automatizado:** `npm test` (43/43 na linha de base).
- **Visual:** screenshots de lista, carrinho, preços, histórico, categorias e login.
- **Acessibilidade:** Lighthouse (a11y ≥ 95) e contraste dos pares principais.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Refatoração de CSS quebrar telas não medidas | checklist por tela + screenshots antes/depois |
| Navegador do ambiente não redimensionar | validar por CSS/min-content e largura forçada, como no M6 |
| Mudança de texto quebrar testes HTTP | manter rótulos estáveis nesta fase; ajustar testes só se necessário |
| Agrupamento de links esconder algo importante | manter “Comparar” visível e medir a descoberta no menu |
| Ícones piorarem a leitura | manter texto ao lado dos ícones e `aria-label` |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-09 | — | Especificação criada e aprovada; inspeção inicial registrada | Nenhum código alterado |
