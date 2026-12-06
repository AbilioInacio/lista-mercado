# M8 — Meu carrinho

| Campo | Valor |
| --- | --- |
| Fase | M8 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M3 (compra) e M7 (navegação) concluídos |

## Objetivo

Transformar a compra aberta no “modo mercado” da família: uma aba **Meu carrinho** para usar no supermercado, com lista compacta, filtros, quantidade pega, preço unitário e total previsto antes do caixa.

## Decisões

- O carrinho **é** a compra aberta (`purchases`); não existe tabela nova de carrinho.
- `/carrinho` é a rota principal; `/compras/nova` e `/compras/:id` redirecionam para ela.
- O preço informado é o **unitário**; o total da linha é calculado (`unitário × quantidade`).
- `purchase_items.price` continua sendo o total da linha (fonte do histórico); `unit_price` é o novo campo.
- A loja é opcional, com padrão **“Mercado”**, e pode ser alterada no carrinho.
- O total previsto soma apenas itens com situação **No carrinho**.
- A lista é compacta: nome, quantidade e último preço; os campos abrem em `<details>`.
- Sem dependências novas.
- Plano aprovado em 2026-12-06; execução sequencial M8 → M9.
- Validação em lote: o lote inteiro é rejeitado se qualquer item for inválido, com erros por `itemId` e valores digitados preservados.
- `POST /compras/:id/itens/:itemId` (M3) continua existindo por compatibilidade; `GET /compras/nova` e `GET /compras/:id` redirecionam para `/carrinho`.

## Escopo

**Entra**

- Migration `003_cart.sql`.
- Filtros por categoria, prioridade, autor, busca e situação.
- Lista compacta expansível com último preço por item.
- Preço unitário, total da linha e total previsto.
- Salvar em lote, finalizar em lote, trocar loja e cancelar.
- JavaScript progressivo para totais ao vivo.
- Testes e documentação.

**Não entra**

- Comparação de produtos (fica na M9).
- Múltiplas lojas na mesma compra.
- Offline real.
- Novas dependências.

## Modelo de dados

### Migration `003_cart.sql`

```sql
ALTER TABLE purchases
  ALTER COLUMN store_name SET DEFAULT 'Mercado';

ALTER TABLE purchase_items
  ADD COLUMN unit_price numeric(10, 2) CHECK (unit_price >= 0);

UPDATE purchase_items
SET unit_price = round(price / NULLIF(quantity, 0), 2)
WHERE price IS NOT NULL;

CREATE OR REPLACE VIEW item_prices AS
SELECT
  pi.item_id,
  p.id AS purchase_id,
  p.family_id,
  p.store_name,
  p.finished_at,
  pi.price,
  pi.bought,
  pi.quantity,
  coalesce(pi.unit_price, round(pi.price / NULLIF(pi.quantity, 0), 2)) AS unit_price
FROM purchase_items pi
JOIN purchases p ON p.id = pi.purchase_id
WHERE pi.price IS NOT NULL
  AND p.status = 'finished';
```

**Validação obrigatória:** `sum(price)` das compras finalizadas deve ser idêntico antes e depois da migration.

## Rotas

| Rota | Função |
| --- | --- |
| `GET /carrinho` | Abre o carrinho aberto ou a tela de início, com filtros |
| `POST /carrinho` | Inicia o carrinho (loja opcional) |
| `POST /carrinho/:id/loja` | Troca o nome da loja |
| `POST /carrinho/:id/salvar` | Salva todos os itens em lote |
| `POST /carrinho/:id/finalizar` | Salva e finaliza na mesma transação |
| `POST /carrinho/:id/cancelar` | Descarta o carrinho; itens seguem pendentes |
| `GET /compras/nova` | Redireciona para `/carrinho` |
| `GET /compras/:id` | Redireciona para `/carrinho` |

## Tela

### Lista compacta (fechada)

```text
Arroz 5 kg                         [No carrinho]
Qtd. 2 pct · Último: R$ 5,95/kg (Pago · Mercado X)
                                       R$ 11,90  ▾
```

- Nome, quantidade, último preço registrado (somente se houver histórico), situação atual e total da linha.
- O último preço mostra a situação (**Pago** ou **Visto**), a loja e a data.
- Item sem histórico não exibe a linha de preço anterior.

### Painel aberto

- Situação: **No carrinho / Não peguei / A decidir**.
- Quantidade pega.
- Preço unitário.
- Total da linha calculado.
- Observação.
- Atalhos **Comparar** e **Ver preços**.

### Comportamento

- Cada item é um `<details>` com `<summary>`; abre por toque, mouse e teclado.
- O formulário em lote envolve a lista; campos dentro de `<details>` fechados continuam sendo enviados.
- **Salvar carrinho** e **Finalizar compra** enviam o formulário inteiro.
- Com JS, o total da linha, o total previsto e o selo de situação atualizam ao digitar.
- Sem JS, o resumo reflete o último estado salvo.
- Rodapé fixo com quantidade no carrinho e **Total previsto**.

### Filtros

- Categoria, prioridade, autor, busca por nome e situação (`Todos`, `No carrinho`, `Não peguei`, `A decidir`).
- Preservados ao salvar e ao finalizar.

### Dados do último preço

`listByPurchase` usa um `LATERAL` na view `item_prices`:

```sql
LEFT JOIN LATERAL (
  SELECT ip.unit_price, ip.store_name, ip.finished_at, ip.bought
  FROM item_prices ip
  WHERE ip.item_id = i.id
    AND ip.family_id = i.family_id
  ORDER BY ip.finished_at DESC, ip.purchase_id DESC
  LIMIT 1
) last_price ON true
```

## Subtarefas

- [x] **M8-1 — Migration 003, backfill e view de preços**
  - criar `003_cart.sql`;
  - rodar no container e conferir o backfill;
  - validar que os totais das compras finalizadas não mudaram;
  - atualizar o `CONTEXT.md` de `src/db/`.

- [x] **M8-2 — Modelo: preço unitário, total da linha e preço anterior**
  - validar preço unitário reaproveitando `parsePrice`;
  - calcular o total da linha em centavos inteiros (sem `float`);
  - mapear `lastUnitPriceText`, `lastPriceSituationLabel`, `lastPriceStore` e `lastPriceAtText`;
  - manter compatibilidade de leitura com `price` antigo;
  - testes unitários.

- [x] **M8-3 — Repositório: lista com último preço, salvamento em lote e resumo**
  - `listByPurchase` com o último preço e filtros;
  - atualização em lote dentro de transação;
  - resumo com `selectedCount` e `estimatedTotal`/`estimatedTotalText`;
  - `purchases.repo` com atualização de loja;
  - escopo sempre por `family_id`.

- [x] **M8-4 — Service e rotas `/carrinho`**
  - `getCart`, `startCart`, `saveCart`, `finishCart`, `cancelCart` e `updateStore`;
  - filtros normalizados;
  - campos em lote: `itemId`, `bought_<id>`, `quantity_<id>`, `unitPrice_<id>` e `note_<id>`;
  - finalizar salva e fecha na mesma transação;
  - redirecionamentos de `/compras/nova` e `/compras/:id`;
  - atualizar `src/app.js` se necessário.

- [x] **M8-5 — Views: lista compacta expansível, início e navegação**
  - `purchases/cart.ejs` com filtros, lista e rodapé fixo;
  - `partials/cart-item.ejs` com `<details>`/`<summary>`;
  - `purchases/start.ejs` com loja opcional e texto de “Iniciar carrinho”;
  - aba **Meu carrinho** no `partials/nav.ejs` (desktop e menu mobile);
  - link “Retomar compra” em `items/index.ejs`;
  - CSS da lista compacta e do rodapé.

- [x] **M8-6 — CSS/JS, testes, validação, documentação e commit**
  - JS de totais ao vivo e atualização do selo;
  - testes unitários e de integração;
  - validação manual em 320 px, teclado, contraste, sem JS e com JS;
  - atualizar `CONTEXT.md` das pastas afetadas, `TAREFAS.md`, `HANDOFF.md`, `status.md` e `history.md`;
  - commit `feat: meu carrinho com preço unitário (M8)`.

## Arquivos afetados

- `src/db/migrations/003_cart.sql`
- `src/models/purchase.model.js`
- `src/repositories/purchase-items.repo.js`
- `src/repositories/purchases.repo.js`
- `src/services/purchase.service.js`
- `src/routes/purchases.routes.js`
- `src/app.js`
- `src/views/purchases/cart.ejs`
- `src/views/purchases/start.ejs`
- `src/views/history/show.ejs` (mostrar total e unitário)
- `src/views/partials/cart-item.ejs`
- `src/views/partials/nav.ejs`
- `src/views/items/index.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js`
- `tests/models.test.js`
- `tests/services.test.js`

## Critérios de aceite

- [x] Aba **Meu carrinho** visível no desktop e no menu mobile.
- [x] `/carrinho` inicia sem loja e assume “Mercado”; loja pode ser alterada.
- [x] A lista fechada mostra nome, quantidade e último preço quando houver histórico.
- [x] O último preço é o mais recente registrado, com situação, loja e data.
- [x] Só ao expandir aparecem os campos de situação, quantidade, preço unitário e observação.
- [x] Expandir/recolher funciona por toque, mouse e teclado.
- [x] Itens recolhidos não perdem os valores já salvos ao salvar o carrinho.
- [x] Salvar quantidade e unitário produz total de linha e total previsto corretos ao centavo.
- [x] “Não peguei” e “A decidir” ficam fora do total previsto.
- [x] Finalizar grava unitário e total, dá baixa só nos itens “No carrinho” e o histórico mostra os dois valores.
- [x] Cancelar mantém os itens pendentes.
- [x] Funciona sem JS; com JS, total ao vivo.
- [x] Escopo por família, CSRF, 404 e validação preservando o que foi digitado.
- [x] Nenhuma dependência nova.

## Testes

### Unitários

- parse e formatação do preço unitário;
- total da linha com arredondamento em centavos;
- mapeamento do último preço (pago/visto, loja e data);
- valores do formulário em lote.

### Integração

- iniciar carrinho sem loja;
- salvar em lote e conferir total previsto;
- item “Não peguei” fora do total;
- finalizar e conferir histórico com unitário e total;
- cancelar e conferir itens pendentes;
- filtros e escopo por família;
- CSRF e validação por item.

### Manual

- 320 px, teclado, contraste e leitor de tela;
- fluxo completo com e sem JavaScript;
- comparação dos totais antes/depois da migration.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Backfill alterar totais antigos | `price` não é alterado; validar `sum(price)` antes/depois |
| Arredondamento de centavos | cálculo em inteiros; `numeric` no banco |
| Campos ocultos em `<details>` não enviados | manter os inputs no DOM e testar o submit com itens fechados |
| Erros em lote sem indicação | mapear erros por `itemId` e re-renderizar com os valores digitados |
| Rodapé fixo cobrindo conteúdo no mobile | testar 320 px e usar `padding-bottom` no container |
| Consulta de último preço lenta | `LATERAL` com `LIMIT 1` e índice existente em `purchase_items.item_id` |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada | — |
| 2026-12-06 | M8-1 | Plano aprovado; migration `003_cart.sql` criada e aplicada (loja padrão, `unit_price`, backfill e view) | `sum(price)` antes/depois = 160.20; 15 linhas com preço receberam unitário |
| 2026-12-06 | M8-2 | Modelo do carrinho: unitário, total em centavos, quantidade em milésimos, lote e último preço | Testes de modelo 12/12 |
| 2026-12-06 | M8-3 | Repositórios: filtros, `LATERAL` do último preço, `updateBatch`, resumo e `updateStore` | Integração 20/20 (`npm test`) |
| 2026-12-06 | M8-4 | Service e rotas `/carrinho` com lote, loja, finalizar/cancelar e redirects de `/compras` | Fluxo HTTP 30/30 |
| 2026-12-06 | M8-5 | Views do carrinho, item compacto, início, nav, links da lista e CSS | HTML validado no fluxo HTTP e na demo |
| 2026-12-06 | M8-6 | JS de totais ao vivo, histórico com unitário, testes, docs e commit | `npm test` 20/20; demo 4 itens/1 último preço; contadores limpos |

## Commit previsto

```text
feat: meu carrinho com preço unitário (M8)
```
