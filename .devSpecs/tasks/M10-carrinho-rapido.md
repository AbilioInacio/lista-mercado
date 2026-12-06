# M10 — Carrinho rápido e compacto

| Campo | Valor |
| --- | --- |
| Fase | M10 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M8 (meu carrinho) e M9 (comparação) concluídos |

## Objetivo

Deixar o modo carrinho mais rápido de operar no mercado: adicionar produto sem sair da tela, marcar item em um toque, editar quantidade/preço/unidade direto na linha, filtros recolhíveis e uma linha mais compacta.

## Escopo

**Entra**

- Filtros retráteis no carrinho.
- Setinhas de quantidade com passo por unidade.
- Bloco “Adicionar produto” no carrinho com o mesmo formulário da lista.
- Atalhos “Só adicionar” (formulário) e “✓” (linha).
- Chips de quantidade/preço que abrem o campo com foco.
- Unidade de medida editável por item na compra.
- Guarda de saída com alterações não salvas.

**Não entra**

- Preço visto com mercado, marca e embalagem (M12).
- Autosave por campo.
- Múltiplas lojas na mesma compra.

## Decisões

- O produto criado no carrinho é gravado em `items` (lista) **e** em `purchase_items` já como **No carrinho**.
- O atalho nunca apaga valores já preenchidos; preço só é gravado se estiver no formulário.
- A unidade alterada vale **só para aquela compra** (`purchase_items.unit`); o item da lista mantém a unidade.
- Gravação continua nos botões existentes; sair com alterações abre diálogo *Salvar e sair / Sair sem salvar / Cancelar*.
- Sem dependências novas.

## Banco (migration `004_cart_units.sql`)

```sql
ALTER TABLE purchase_items ADD COLUMN unit text NOT NULL DEFAULT 'un';
UPDATE purchase_items pi SET unit = i.unit FROM items i WHERE i.id = pi.item_id;
ALTER TABLE purchase_items
  ADD CONSTRAINT purchase_items_unit_check
  CHECK (unit IN ('un', 'kg', 'g', 'L', 'ml', 'pct'));
```

Validação: toda linha de `purchase_items` com `unit` igual a `items.unit` após o backfill.

## Rotas

| Rota | Função |
| --- | --- |
| `POST /carrinho/:id/itens` | Cria item na lista e o coloca no carrinho |
| `POST /carrinho/:id/itens` (`atalho=1`) | Só adicionar: defaults, sem preço |
| `POST /carrinho/:id/pegar/:itemId` | Salva o lote e marca aquele item “No carrinho” |
| `POST /carrinho/:id/salvar` | Aceita `unit_<id>` e `next` validado |
| `POST /carrinho/:id/finalizar` | Aceita `unit_<id>` |

## Tela

- Linha fechada: nome, chip de quantidade, chip de preço, botão ✓, total e chevron.
- “Último preço” sai da linha e passa para o painel expandido.
- Chips abrem o `<details>` e focam o campo correspondente.
- Painel: situação, quantidade com `−/+`, unidade, preço unitário, total, observação, links.
- Filtros dentro de `<details>`, fechado por padrão, aberto quando há filtro ativo.
- Bloco “Adicionar produto” usa `partials/item-fields` e dois botões.

## Subtarefas

- [x] **M10-1 — Migration 004 e unidade por compra**
  - criar `004_cart_units.sql`;
  - backfill e validação;
  - `purchase-items.repo` lendo/gravando `unit`;
  - `fromItemRow` usando a unidade da compra.
- [x] **M10-2 — Modelo, serviço e rotas**
  - `validateCartEntry` com unidade;
  - `entriesFromCartBody`/`cartValuesFromBody` com `unit_<id>`;
  - `addItemToCart` (normal e atalho) criando item + linha do carrinho;
  - `markItemBought` reaproveitando `saveCart`;
  - `next` validado como caminho interno.
- [x] **M10-3 — Views**
  - filtros retráteis;
  - bloco de novo produto com o mesmo formulário da lista;
  - linha compacta com chips, ✓ e stepper;
  - select de unidade no painel.
- [x] **M10-4 — CSS**
  - linha compacta, chips, stepper e resumo de filtros;
  - responsivo em 320 px e temas claro/escuro.
- [x] **M10-5 — JS progressivo**
  - stepper por unidade;
  - chips com foco;
  - dirty-tracking, diálogo de saída e `beforeunload`.
- [x] **M10-6 — Testes, validação, docs e commit**
  - unitários e integração;
  - validação com/sem JS, teclado, 320 px;
  - `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md`.

## Arquivos afetados

- `src/db/migrations/004_cart_units.sql`
- `src/models/purchase.model.js`
- `src/repositories/purchase-items.repo.js`
- `src/services/purchase.service.js`
- `src/routes/purchases.routes.js`
- `src/views/purchases/cart.ejs`
- `src/views/partials/cart-item.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js`
- `tests/models.test.js`
- `tests/services.test.js`

## Critérios de aceite

- [ ] Filtros recolhidos por padrão; abrem sozinhos quando ativos.
- [ ] `−`/`+` alteram a quantidade respeitando o passo da unidade.
- [ ] Chips de quantidade e preço abrem e focam o campo certo.
- [ ] Produto novo entra na lista e no carrinho no mesmo submit.
- [ ] “Só adicionar” exige apenas o nome.
- [ ] ✓ marca “No carrinho” em um toque preservando os valores.
- [ ] Unidade editável por item aparece no histórico da compra.
- [ ] Sair com alterações oferece salvar, sair ou cancelar.
- [ ] Funciona sem JS, teclado e 320 px; sem dependências novas.

## Testes

- **Unitários:** unidade na entrada do lote; defaults do atalho; passo da unidade; validação de `next`.
- **Integração:** adicionar item pelo carrinho; atalho sem preço; ✓; unidade gravada e exibida no histórico; CSRF e escopo por família.
- **Manual:** 320 px, teclado, sem JS, tema escuro, sair com alterações.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Diálogo de saída irritante | só com alteração real; `beforeunload` apenas em recarregar/fechar |
| Open redirect no `next` | aceitar só caminho iniciado com `/` e sem `//` |
| Atalho salvar outros itens | comportamento explícito + flash com a contagem |
| Compactar e perder acessibilidade | alvos ≥ 44 px, `aria-label`, foco visível |
| Backfill errado | validar contagem antes/depois |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada e aprovada | — |
| 2026-12-06 | M10-1 | Migration `004_cart_units.sql` aplicada com backfill | 21 linhas, 21 iguais, 0 divergentes |
| 2026-12-06 | M10-2 | Modelos, repositório, service (`addItemToCart`, `markItemBought`) e rotas novas | `npm test` 28/28 na etapa |
| 2026-12-06 | M10-3 | Views: filtros retráteis, bloco de novo produto, linha compacta, chips, ✓ e setinhas | HTML conferido em `/carrinho` |
| 2026-12-06 | M10-4 | CSS compacto, chips, stepper, filtros e diálogo de saída | screenshot claro/escuro no navegador |
| 2026-12-06 | M10-5 | JS: stepper (12→13), chip abre/foca, diálogo de saída e `beforeunload` | testes no navegador sem erros de console |
| 2026-12-06 | M10-6 | Testes de modelo e integração; docs e commit | `npm test` 29/29; fluxo HTTP 302 + item na lista e no carrinho |
