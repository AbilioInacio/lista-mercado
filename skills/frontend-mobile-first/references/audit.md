# Auditoria mobile-first — M6-2

Data: 2026-12-06
Método: navegação real no navegador do app (Chromium embutido), login `demo@lista.local`,
medições via DOM e análise estática do CSS. O viewport disponível ficou entre **305 e 320 px**;
360/768/1280 foram avaliados por análise de `min-content` e media queries, porque o CSP
(`frame-ancestors 'none'`) impede testar a app dentro de iframes e popups são bloqueados.

## Resumo por tela

| Tela | 320 px | Observação |
| --- | --- | --- |
| Login / Registro | ✅ | limpas, campos de 16 px, sem overflow |
| Lista | ⚠️ | topbar de 114 px em 2–3 linhas; filtros com selects de 13,3 px |
| Categorias | ❌ | **overflow horizontal** (332 px de largura mínima) |
| Família | ✅ | sem overflow; link “Usar código” quebra no meio |
| Compra (checklist) | ⚠️ | radios com alvo de 21 px; formulário muito alto |
| Histórico (lista) | ✅ | cards claros, sem overflow |
| Histórico (detalhe) | ⚠️ | metadados e “Ver preços” com espaçamento morto |
| Preços | ⚠️ | boa leitura, mas duas ações principais concorrentes |
| 404 | ✅ | clara e com retorno |
| 768 / 1280 | ⚠️ | sem overflow previsto; container fixo em 720 px |

## Achados priorizados

### Bloqueante

Nenhum: os fluxos funcionam e não há erro de console.

### Alto

1. **Overflow horizontal em `/categorias`** — `src/public/css/app.css:665` (`.category-rename`)
   com `flex: 1 1 240px` + input de largura intrínseca + botão “Salvar” gera
   `scrollWidth: 332px` para viewport de 305–320 px. O card e o botão saem da tela.
2. **Topbar excessivamente alta no mobile** — `src/public/css/app.css:73-119`.
   Medição em 320 px: topbar **114 px**, marca com 2 linhas (48 px) e nav com 2 linhas (94 px).
   “Sair” fica colado/cortado na borda direita.
3. **Alvos de situação no checklist com 21 px** — `src/public/css/app.css:779`
   (`.status-options label`). “Comprado / Não comprado / Sem marcação” são a ação principal
   da tela e ficam abaixo de 44 px.
4. **Selects dos filtros com 13,3 px** — `src/public/css/app.css:500-510`; sem `font-size`
   explícito, o navegador usa o padrão. No iOS isso provoca zoom ao focar e quebra o ritmo
   tipográfico (os demais campos usam 16 px).

### Médio

5. **`<summary>` de “Adicionar item/Nova categoria” com 24 px** — `src/public/css/app.css:470`.
   É um dos primeiros controles da tela e tem alvo pequeno.
6. **Ações de texto estreitas** — Preços/Editar/Remover medem 36–40 px de largura
   (`item-card.ejs` + `app.css:426-436`). Altura 44 px, largura abaixo do ideal; no mobile
   os três ficam apertados na mesma linha (`.item-actions` vira `row` em ≤560 px).
7. **Duas ações principais na página de preços** — “Reativar na lista” (primário) e
   “Voltar para a lista” (secundário) disputam atenção no topo (`items/prices.ejs:14-27`).
8. **Espaçamento morto no detalhe do histórico** — `app.css:884` (`.history-item-actions a`)
   com `min-height: 44px` cria um vão grande antes de “Ver preços”; metadados (prioridade,
   situação, quantidade, preço, autor) quebram em muitas linhas.
9. **Checklist muito alto** — cada item repete 3 radios + quantidade + preço + observação +
   salvar. Com 4 itens a página passa de 4 telas; falta hierarquia/compactação
   (`purchases/show.ejs` + `partials/purchase-item.ejs`).
10. **Desktop subutilizado** — container fixo em 720 px (`app.css:83,123`). Em 1280 px
    sobram ~280 px de cada lado e a lista continua em uma coluna.

### Baixo

11. **Cores fora dos tokens** — `app.css:65,307,313,319,332,359,536` usam hex fixos
    (`#f1f5f9`, `#bbf7d0`, `#fecaca`, `#fde68a`, `#f0fdfa`), contrariando a centralização.
12. **Link “Usar código”** quebra no meio da frase em 320 px (`family/index.ejs:47-49`).
13. **Tema PWA desatualizado** — `manifest.webmanifest`, `head.ejs` e os PNGs usam o teal
    atual (`#0f766e`); precisam acompanhar a nova paleta.
14. **Sem `prefers-reduced-motion`** — hoje não há animações relevantes, mas o token deve
    existir antes de qualquer transição nova.
15. **`count-badge`/`code`/`badge`** com cores fixas dificultam a troca de paleta.

## O que já está bom (manter)

- Labels em todos os campos, `autocomplete`, `inputmode` e foco no primeiro erro.
- Campos de formulário com 16 px e altura ~47 px.
- Skip link, `aria-current`, foco visível, `aria-label` nos botões repetidos.
- Contraste atual WCAG AA (auditoria da M5-3).
- Estados vazio/erro/sucesso claros; 404 amigável.
- Sem overflow em lista, família, compra, histórico e preços.
- Sem erros de console; PWA e testes seguem funcionando.

---

# Plano do redesign (M6-3 e M6-4)

## Direção visual

**“Mercado da Família”**: papel de feira + hortifruti. Fundo areia quente, superfícies
claras, verde-folha como cor de ação e terracota como acento raro. Cantos médios, sombras
suaves em duas camadas, bordas tintadas de verde. Tipografia do sistema, escala mais clara,
números tabulares para dinheiro. Nada de gradiente, vidro ou animação decorativa.

## Tokens (`:root`, `app.css`)

1. **Base** (paleta de `references/palette.md`): `--leaf-*`, `--clay-*`, `--sand-*`,
   `--ink-900`, `--muted-600`, `--success/warning/danger`.
2. **Semânticos**: `--color-bg`, `--color-surface`, `--color-surface-alt`, `--color-text`,
   `--color-muted`, `--color-border`, `--color-primary`, `--color-primary-hover`,
   `--color-on-primary`, `--color-accent`, `--color-success/warning/danger` + `*-bg`;
   `--color-focus`; `--priority-high/medium/low` + `*-bg`.
3. **Métricas**: espaçamento 4/8/12/16/24/32/48; raios 8/12/16/999; sombras 2 níveis;
   tipografia 0.75→2rem; largura de leitura 65ch; container 720 → 960 px em ≥1024.
4. **Breakpoints**: base 320; 480 (2 colunas de formulário); 640 (nav inline, cartões
   mais densos); 900 (lista em 2 colunas); 1280 (container 960 centrado).
5. **Foco**: `3px solid var(--color-focus)` com offset 2px; `prefers-reduced-motion`.
6. **Tema**: `data-theme="auto|light|dark"` no `<html>`; `auto` segue o sistema.
   Preferência na sessão via `POST /tema` (CSRF, sem JS). Tokens escuros definidos em
   `references/palette.md`; o seletor fica no rodapé (Automático/Claro/Escuro) e
   funciona também nas telas de login/erro.

## Componentes e telas

| Área | Mudança |
| --- | --- |
| Topbar | mobile: marca curta em uma linha + botão Sair; navegação principal em **barra inferior fixa** (4 links, 44 px) em <640; a partir de 640, nav volta para a topbar. `aria-current` mantido. |
| Lista | cards de item mais compactos; título + meta em pills; ações em linha única com separador; filtros em `<details>` fechado no mobile; selects 16 px; resumo da compra aberta como faixa de destaque. |
| Categorias | linha em grid `1fr auto` com `min-width: 0`; ações abaixo em ≤420 px; elimina o overflow de 332 px. |
| Compra | situação como **segmented control** de 3 botões/labels de 44 px; quantidade e preço em 2 colunas; observação em `<details>` “Adicionar observação”; botão salvar largura total; resumo compacto. |
| Histórico | lista com total em destaque e data curta; detalhe com resumo 2×2 + total; itens em linhas e “Ver preços” como link discreto, sem vão de 44 px. |
| Preços | resumo 2×2; gráfico com margem e legenda; uma ação primária (Reativar) + link “Voltar” discreto; tabela de registros com total/unitário alinhados à direita. |
| Família | convite em bloco mono, ações claras, link “Usar código” em linha própria. |
| Auth/erros | mesmo card, foco e botões; nada de estrutura nova. |
| Tema | seletor **Automático / Claro / Escuro** no rodapé; `data-theme` no `<html>`; preferência em sessão (`POST /tema` com CSRF); tokens escuros próprios. |
| PWA | atualizar `theme-color`/`background_color`, manifest e regenerar os 3 PNGs com `#1F6B4A`; `theme-color` do head acompanha o tema. |
| Movimento | só `opacity/transform`; 150–200 ms; respeitar `prefers-reduced-motion`. |

## Arquivos previstos

- `src/public/css/app.css` — reescrita com tokens e componentes.
- `src/views/partials/nav.ejs`, `head.ejs`, `footer.ejs` (nav inferior + seletor de tema),
  `item-card.ejs`, `purchase-item.ejs`, `price-sparkline.ejs`, `flash.ejs`, `item-fields.ejs`.
- `src/middleware/locals.js` (expor `theme`), `src/routes/theme.routes.js` (POST `/tema`),
  `src/app.js` (montar a rota).
- `src/views/items/index.ejs`, `items/prices.ejs`, `items/form.ejs`,
  `categories/index.ejs`, `family/index.ejs`, `family/entrar.ejs`,
  `purchases/start.ejs`, `purchases/show.ejs`, `history/index.ejs`, `history/show.ejs`,
  `auth/login.ejs`, `auth/registro.ejs`, `errors/*.ejs`.
- `src/public/manifest.webmanifest`, `src/views/partials/head.ejs` e os PNGs em
  `src/public/img/` (regenerar com a nova cor).
- Documentação: `src/public/CONTEXT.md`, `src/views/CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`.

## Riscos

- **Regressão de fluxo**: CSS/estrutura novos podem quebrar formulários; mitigar rodando
  `npm test` + teste manual dos fluxos.
- **Testes HTTP** dependem de texto, não de classes — mudanças de classe são seguras; não
  renomear textos/labels sem atualizar testes.
- **Nav inferior** muda a ordem de tabulação; validar teclado e skip link.
- **Cores**: só trocar tokens; validar com `contrast-check.mjs` + inspeção real.
- **Ícones**: regenerar PNGs a partir do SVG com a cor nova; manter maskable.

## Critérios de aceite (M6-3/M6-4)

- [ ] Zero overflow horizontal em 320, 360, 768 e 1280 px (medido no DOM).
- [ ] Topbar ≤ 72 px no mobile; nav inferior com alvos ≥ 44 px.
- [ ] Todos os controles interativos com alvo ≥ 44 px (exceto links inline de texto).
- [ ] Selects e inputs com 16 px no mobile.
- [ ] Paleta 100% em `:root`; nenhum hex fora dos tokens.
- [ ] Contraste AA revalidado nos temas claro **e escuro**; `theme-color` acompanha o tema.
- [ ] Seletor Automático/Claro/Escuro persiste na sessão, funciona sem JS e o automático
      segue `prefers-color-scheme`.
- [ ] Fluxos completos (registro, item, compra, finalizar, histórico, preços, reativar)
      funcionando com teclado e sem JS.
- [ ] Screenshots de lista, compra, histórico, preços e categorias em 320 e 1280.
- [ ] `npm test` verde; PWA instalável com o novo tema; docs atualizados.

## Resultado da execução (M6-3)

Implementado em 2026-12-06:

- **Overflow eliminado**: `/categorias` agora usa grid `minmax(0,1fr) auto`; todas as 8 telas medidas ficaram sem scroll horizontal (~600 px).
- **Topbar** reduzida para 55 px; marca em uma linha. No mobile (<640) a navegação virou **barra inferior fixa** com 5 alvos de 52 px; a partir de 640 volta para o topo.
- **Checklist**: situação em segmented control de 44 px, quantidade/preço em 2 colunas (≥480), observação em `<details>`.
- **Categorias**: input + Salvar na mesma linha e ações (contagem/Remover) abaixo; sem overflow.
- **Preços**: ação primária única (Reativar) + link “Voltar”; sparkline com 132 px.
- **Histórico**: detalhe compacto, resumo 2×2, “Ver preços” inline.
- **Tema claro/escuro/auto**: `data-theme` no `<html>`, preferência na sessão, seletor no rodapé, `theme-color` por tema; preservado ao entrar/criar conta.
- **PWA**: manifest, SVG e PNGs atualizados para `#1f6b4a`; fundo `#fbf8f1`.
- **Acessibilidade**: Lighthouse 100 em `/`, `/compras/:id` e `/itens/:id/precos`; foco visível nos dois temas; skip link funcional.
- **Contraste**: 22 pares (claro + escuro) ≥ 4.5:1; `npm test` 16/16; 14 verificações de tema passaram (CSRF, redirect seguro, auto/claro/escuro).

### Fechamento M6-4

- Marca, “Sair” e ações de item ganharam padding/alvo para ≥ 44 px; “Ver preços” subiu para 44 px.
- 320 px testado forçando `body` a 320: nenhum filho passou de 321 px; sem overflow em nenhuma das 8 páginas.
- Teclado validado: skip link, `<details>` com Enter e radios com setas; foco visível de 3 px.
- Tema claro conferido em 8 páginas sem erros de console; 404 registra apenas o próprio status.
- Lighthouse 100 (a11y, boas práticas, SEO) em `/` e `/compras/:id`.
- Limitação registrada: o navegador embutido não redimensiona; 360/768/1280 avaliados por CSS/min-content.
