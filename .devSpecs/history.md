# HISTORY — histórico de alterações

> Registro **append-only**. A entrada mais recente fica no topo.
> Nunca reescreva entradas antigas; correções entram como uma nova entrada.
>
> Documentos relacionados: [HANDOFF.md](../HANDOFF.md) (estado atual), [TAREFAS.md](../TAREFAS.md) (índice) e [status.md](status.md) (tarefa em andamento).

## Modelo de entrada

```md
## AAAA-MM-DD — ID — Título

- **Tipo:** feat | fix | docs | refactor | test | chore
- **O que mudou:**
- **Por quê:**
- **Arquivos principais:**
- **Validação:**
- **Problemas e solução:**
- **Commit:**
```

---

## 2026-12-06 — M8 — Meu carrinho com preço unitário

- **Tipo:** feat
- **O que mudou:**
  - nova migration `003_cart.sql`: loja padrão “Mercado”, coluna `purchase_items.unit_price`, backfill `price ÷ quantity` e recriação da view `item_prices`;
  - modelo do carrinho com preço unitário, total da linha em centavos, quantidade em milésimos, leitura do lote e mapeamento do último preço;
  - repositórios com filtros de busca/situação, `LATERAL` do último preço, resumo com total previsto, atualização em lote e troca de loja;
  - rotas `/carrinho` (abrir, iniciar, loja, salvar, finalizar, cancelar) e redirects de `/compras/nova` e `/compras/:id`;
  - views `purchases/cart.ejs` e `partials/cart-item.ejs`, início do carrinho, aba no nav, links na lista, rodapé fixo e CSS/JS progressivo;
  - histórico mostra total da linha e preço unitário.
- **Por quê:** transformar a compra aberta no “modo mercado” da família, com lista compacta, quantidade pega, preço unitário e total previsto antes do caixa.
- **Arquivos principais:** `src/db/migrations/003_cart.sql`, `src/models/purchase.model.js`, `src/repositories/purchase-items.repo.js`, `src/repositories/purchases.repo.js`, `src/services/purchase.service.js`, `src/routes/purchases.routes.js`, `src/views/purchases/cart.ejs`, `src/views/partials/cart-item.ejs`, `src/public/css/app.css`, `src/public/js/app.js`, `tests/`.
- **Validação:** `sum(price)` das compras finalizadas manteve **160.20**; `npm test` **20/20**; fluxo HTTP do carrinho **30/30**; demo com 4 itens, 1 último preço e 2 no filtro “No carrinho”; `node --check` nos arquivos JS; contadores e e-mails de teste limpos.
- **Problemas e solução:** o detalhe do histórico não mostrava o preço unitário; a view `history/show.ejs` foi ajustada para exibir total e unitário. Itens dentro de `<details>` fechados continuam no DOM e são enviados no lote; o formulário usa `formaction` para salvar/finalizar sem aninhar forms.
- **Commit:** `feat: meu carrinho com preço unitário (M8)`

---

## 2026-12-06 — DOC-3 — Estratégia de arquivos formalizada

- **Tipo:** docs
- **O que mudou:**
  - `AGENTS.md` ganhou a seção 10 com fontes de verdade, planejamento obrigatório, execução e conclusão;
  - a regra 1.2 passou a exigir o registro do plano em `.devSpecs/tasks/` e o apontamento no `status.md` antes da implementação;
  - `TAREFAS.md`, `CONTEXT.md` e `HANDOFF.md` foram alinhados ao fluxo.
- **Por quê:** garantir que todo planejamento futuro seja dividido e organizado em arquivos, com progresso e histórico rastreáveis.
- **Arquivos principais:** `AGENTS.md`, `.devSpecs/history.md`, `.devSpecs/status.md`, `TAREFAS.md`, `CONTEXT.md`, `HANDOFF.md`, `PLANO.md`.
- **Validação:** links e Markdown revisados; `git diff --check`; nenhum código de aplicação alterado.
- **Problemas e solução:** risco de o planejamento voltar a ficar só no chat; a regra agora exige arquivo, link no índice e `status.md` antes de codar.
- **Commit:** `docs: formaliza a estratégia de tarefas no AGENTS`

---

## 2026-12-06 — DOC-2 — Reestruturação da documentação

- **Tipo:** docs
- **O que mudou:**
  - criada a pasta `.devSpecs/` com `status.md`, `history.md` e `tasks/`;
  - criadas as especificações `tasks/M8-meu-carrinho.md` e `tasks/M9-comparacao.md`, uma por fase;
  - `TAREFAS.md` passou a apontar para as novas especificações;
  - `AGENTS.md` ganhou o fluxo de leitura e atualização de `status.md` e `history.md`;
  - `CONTEXT.md`, `HANDOFF.md` e `PLANO.md` atualizados para refletir a nova estrutura.
- **Por quê:** separar o detalhe das tarefas, o progresso ao vivo e o histórico de alterações; facilitar a retomada do trabalho e a investigação de problemas futuros.
- **Arquivos principais:** `.devSpecs/*`, `TAREFAS.md`, `AGENTS.md`, `CONTEXT.md`, `HANDOFF.md`, `PLANO.md`.
- **Validação:** links relativos e Markdown revisados; nenhum código de aplicação alterado; `git diff --check`.
- **Problemas e solução:** risco de duplicação entre `TAREFAS.md`, `status.md` e `HANDOFF.md`; responsabilidades separadas (índice, progresso, estado e histórico).
- **Commit:** `docs: cria .devSpecs com status, histórico e tarefas`

---

## Histórico consolidado — M0 a M7

| Fase | Entrega | Status | Referência |
| --- | --- | --- | --- |
| DOC | Governança, `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta | ✅ | `HANDOFF.md` |
| M0 | Docker Compose, Express + EJS, migrations, pool Postgres, `/health`, 404/500 e CSS base | ✅ | `HANDOFF.md` |
| M1 | Registro/login/logout, sessão em Postgres, CSRF, rate-limit, família e convite por código | ✅ | `HANDOFF.md` |
| M2 | Categorias padrão, CRUD de itens/categorias, lista agrupada e filtros | ✅ | `HANDOFF.md` |
| M3 | Compra: iniciar, checklist, comprado/não comprado, preços, finalizar e cancelar | ✅ | `HANDOFF.md` |
| M4 | Histórico de compras, detalhe, preços por item com sparkline e reativação | ✅ | `HANDOFF.md` |
| M5 | PWA, estados vazios/erros, acessibilidade, seed de demonstração e testes | ✅ | `HANDOFF.md` |
| M6 | Redesign mobile-first, paleta “Mercado da Família”, tema claro/escuro e correção de CSS/JS na LAN | ✅ | `HANDOFF.md` |
| M7 | Menu hambúrguer, tema no menu, novo bloco “Adicionar item” e filtros estilizados | ✅ | `HANDOFF.md` |
| GIT | Repositório, remote `origin`, commits e pushes do MVP | ✅ | `HANDOFF.md` |

> Os detalhes de validação de cada fase estão no `HANDOFF.md`; a divisão histórica de tarefas está no `TAREFAS.md`.

## Problemas e soluções conhecidos

| Problema | Solução / observação | Origem |
| --- | --- | --- |
| CSS/JS não carregavam ao abrir o app por IP na LAN | CSP do Helmet emitia `upgrade-insecure-requests` em dev; o directive ficou restrito à produção | M6-7 |
| PWA não instala pelo IP da LAN | Service worker exige contexto seguro (localhost ou HTTPS) | M6-7 |
| `node --watch` não recarrega de forma confiável no Docker/Windows | Reiniciar com `docker compose restart app` após editar `src/app.js` | M0/M6 |
| CSS/JS antigos após alteração em dev | Cache 0 em desenvolvimento e `?v=` nos estáticos | M7 |
| Duas fontes de verdade para carrinho e compra | Decisão: o carrinho é a própria compra aberta (`purchases`) | M8 |
