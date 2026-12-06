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
