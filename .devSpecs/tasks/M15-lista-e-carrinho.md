# M15 — Lista de compras e carrinho

| Campo | Valor |
| --- | --- |
| Fase | M15 |
| Status | ⬜ Pendente |
| Responsável | Agente |
| Atualizado em | 2026-12-09 |
| Painel | [status.md](../status.md) |
| Depende de | M14 (design system e navegação) concluído |

## Objetivo

Melhorar os dois fluxos mais usados do app — **montar a lista** e **comprar no carrinho** — reduzindo atrito, rolagem e ambiguidade, sem alterar o modelo de dados nem as regras de negócio existentes.

## Diagnóstico de partida

| Achado | Evidência |
| --- | --- |
| Filtros da lista sempre abertos e pesados no mobile | `src/views/items/index.ejs:78` |
| CTA duplicado: “Retomar carrinho” no cabeçalho + banner “Abrir carrinho” | `src/views/items/index.ejs:19-40` |
| Ações do item em coluna no desktop | `src/public/css/app.css:2558` |
| Categoria = card separado; listas esparsas ficam longas | `src/views/items/index.ejs:163` |
| Carrinho mostra finalizar/cancelar antes do total | `src/views/purchases/cart.ejs:266-321` |
| Loja em card com input permanente e “Adicionar produto” no topo | `src/views/purchases/cart.ejs:33-116` |
| Sem feedback de “salvo” no contexto; só o diálogo de saída | `src/public/js/app.js:208-307` |
| Rótulo “No carrinho” também descreve a situação do item | `src/views/partials/cart-item.ejs:27-32` |

## Escopo

**Entra**

- **Lista**
  - cadastro rápido com campos essenciais e detalhes avançados recolhidos;
  - filtros recolhíveis com resumo e chips de filtros ativos;
  - linha de item compacta, ações em menu “⋯” e prévia de preço (se aprovada);
  - cabeçalhos de categoria recolhíveis;
  - CTA de carrinho consolidado e estado vazio com onboarding curto.
- **Carrinho**
  - reordenar a informação: loja → filtros → itens → total → ações;
  - loja editável inline;
  - total e ação principal em barra fixa no mobile e sidebar sticky no desktop;
  - resumo antes de finalizar e feedback de “salvo”;
  - “Cancelar” em zona de perigo discreta;
  - renomear a situação “No carrinho” para “Peguei” (com ajuste de testes).

**Não entra**

- Adicionar item à compra fora do carrinho (a menos que aprovado como pequena feature).
- Schema, migrations, autosave, múltiplas lojas ou notificações.
- Dependências novas.

## Decisões propostas

- Filtros da lista seguem o padrão já usado no carrinho (`<details>`), abertos apenas quando há filtro ativo.
- O formulário rápido mostra produto, quantidade/unidade, categoria e prioridade; marca, embalagem e preço ficam em “Mais detalhes”.
- Ações destrutivas (Remover/Cancelar) ficam visualmente separadas das ações primárias.
- “Peguei / Não peguei / A decidir” substitui “No carrinho / Não peguei / A decidir” na situação da compra.
- A prévia de preço na lista só entra se houver uma consulta read-only pequena e aprovada; caso contrário, fica para outra fase.
- Nenhuma regra de negócio muda; o servidor continua renderizando tudo.

## Subtarefas

- [ ] **M15-1 — Lista: cadastro rápido e hierarquia**
  - separar campos essenciais de avançados em `partials/item-fields.ejs`;
  - manter validação, foco no erro e funcionamento sem JS;
  - revisar textos e estado vazio.
- [ ] **M15-2 — Lista: filtros e agrupamento**
  - transformar filtros em `<details>` com resumo de ativos;
  - adicionar chips para remover filtros individualmente;
  - avaliar categorias recolhíveis e cabeçalho de grupo.
- [ ] **M15-3 — Lista: linha de item**
  - compactar metadados e alinhar ações;
  - mover Editar/Remover para menu “⋯”;
  - incluir prévia de preço somente se aprovada.
- [ ] **M15-4 — Carrinho: informação e ações**
  - reordenar blocos e consolidar o CTA do carrinho;
  - loja inline, total antes das ações e sidebar/sticky;
  - feedback de “salvo” e confirmação de finalização;
  - ajustar rótulos de situação.
- [ ] **M15-5 — Testes, validação, docs e commit**
  - atualizar testes de texto impactados;
  - validar 320/360/768/1280, teclado e sem JS;
  - `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md` e commit.

## Arquivos afetados

- `src/views/items/index.ejs`
- `src/views/partials/item-card.ejs`
- `src/views/partials/item-fields.ejs`
- `src/views/purchases/cart.ejs`
- `src/views/partials/cart-item.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js` (somente ajustes de interação progressiva)
- `src/repositories/items.repo.js` ou `src/repositories/reports.repo.js` **somente se** a prévia de preço for aprovada
- `tests/services.test.js` (rótulos e fluxos impactados)
- Documentação: `src/views/CONTEXT.md`, `src/views/items/CONTEXT.md`, `src/views/purchases/CONTEXT.md`, `src/views/partials/CONTEXT.md`, `src/public/css/CONTEXT.md`, `src/public/js/CONTEXT.md`

## Critérios de aceite

- [ ] Lista sem filtros mostra no máximo uma linha de resumo; filtros só abrem quando ativos.
- [ ] Cadastro rápido exige apenas os campos essenciais e mantém os avançados acessíveis.
- [ ] Linha de item não tem ações empilhadas no desktop nem espaço morto.
- [ ] Carrinho mostra total **antes** de finalizar/salvar.
- [ ] No desktop, total e ações ficam visíveis sem rolar até o fim.
- [ ] Feedback de salvamento é perceptível sem JS.
- [ ] Situação da compra sem ambiguidade (“Peguei”).
- [ ] Fluxo completo funciona sem JS, no teclado e em 320 px.
- [ ] Nenhuma migration ou dependência nova.

## Testes

- **Unitários/integração:** fluxos de adicionar, filtrar, salvar, finalizar e cancelar; rótulos atualizados.
- **Manual:** 320/360/768/1280, teclado, tema claro/escuro, sem JS.
- **Visual:** screenshots da lista (com/sem filtro) e do carrinho (mobile/desktop).

## Riscos

| Risco | Mitigação |
| --- | --- |
| Testes HTTP dependem de textos | atualizar expectativas junto com a mudança e rodar `npm test` |
| `details` aninhados confundirem teclado | validar Tab/Enter/Esc e foco visível |
| Sidebar desktop esconder conteúdo | breakpoint ≥1024 px e fallback em coluna única |
| Menu “⋯” esconder ações importantes | manter rótulos acessíveis e testar descoberta |
| Renomear “No carrinho” quebrar histórico | ajustar view/testes e manter o valor booleano no banco |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-09 | — | Especificação criada e aprovada; implementação pendente | Nenhum código alterado |
