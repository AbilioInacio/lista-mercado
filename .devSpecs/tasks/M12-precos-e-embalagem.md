# M12 — Preços vistos, mercados, marca e embalagem

| Campo | Valor |
| --- | --- |
| Fase | M12 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M10 (carrinho rápido) e M11 (calculadora) concluídos |

## Objetivo

Registrar preço **sem abrir compra**, vinculado a um mercado reutilizável, com identidade por marca e por conteúdo de embalagem — mantendo o custo por kg/L/un comparável entre mercados.

## Decisões

- Preço manual vive em `price_observations`; compras finalizadas continuam em `item_prices`.
- Uma view `item_price_history` une as duas fontes e alimenta a página de preços e relatórios.
- Mercado é registro por família (`stores`), sem duplicar por caixa/espaço. **Decisão de 2026-12-06:** a chave única usa `lower` + espaços das pontas + colapso de espaços internos (`regexp_replace(btrim(name), '\s+', ' ', 'g')`); **acentos continuam distintos** (`São João` ≠ `Sao Joao`) para não introduzir extensão/dependência nova.
- **Nome-base do produto** (`items.product_name`, ex.: “Leite integral”) separa o produto dos atributos **marca** e **embalagem**. O agrupamento para comparação entre variantes fica no **M13**; aqui só se captura e exibe.
- **Decisão de 2026-12-06:** `items.name` é o próprio nome-base (produto); marca e embalagem ficam em campos separados e são exibidas na linha do item. Assim “Leite integral” é o nome, “Italac” é a marca e “1 L” é a embalagem.
- Marca e “é embalagem” são campos do item; cada marca/tamanho é um item.
- Marcar “é embalagem” **não** muda a quantidade a comprar: ela continua sendo o **número de embalagens**; o conteúdo (`800 g`) é campo próprio e a multiplicação é automática (2 × 800 g = 1,6 kg).
- O marcador é **discreto na linha** do formulário; o campo de conteúdo aparece compacto só quando marcado.
- A normalização por conteúdo vale para o mesmo item (página de preços) e é a base do comparador do **M13**; a calculadora do **M11** é independente e não depende do banco.
- Sem dependências novas.

## Banco (migration `006_prices_stores.sql`)

```sql
CREATE TABLE stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX stores_family_name ON stores
  (family_id, lower(regexp_replace(btrim(name), '\s+', ' ', 'g')));

ALTER TABLE items
  ADD COLUMN product_name text,
  ADD COLUMN brand text,
  ADD COLUMN is_package boolean NOT NULL DEFAULT false,
  ADD COLUMN package_quantity numeric(10, 3) CHECK (package_quantity > 0),
  ADD COLUMN package_unit text;

-- Backfill seguro: cada item existente vira o próprio produto (nada agrupa por engano).
UPDATE items SET product_name = name WHERE product_name IS NULL;

CREATE INDEX items_family_product ON items (family_id, lower(btrim(product_name)));

ALTER TABLE purchases ADD COLUMN store_id uuid REFERENCES stores(id) ON DELETE SET NULL;

CREATE TABLE price_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  store_id uuid REFERENCES stores(id) ON DELETE SET NULL,
  store_name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('seen', 'paid')),
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity numeric(10, 3) NOT NULL DEFAULT 1,
  unit text NOT NULL,
  package_quantity numeric(10, 3),
  package_unit text,
  observed_at timestamptz NOT NULL DEFAULT now(),
  observed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  note text
);
CREATE INDEX price_observations_item ON price_observations (item_id, observed_at DESC);
CREATE INDEX price_observations_family ON price_observations (family_id, observed_at DESC);
```

- Backfill: `store_name` distintos de `purchases` viram `stores` e preenchem `purchases.store_id`.
- `purchase_items` ganha snapshot de `package_quantity`/`package_unit` para o histórico não mudar se o item mudar.
- View `item_price_history` = `item_prices` ∪ `price_observations`.

## Rotas

| Rota | Função |
| --- | --- |
| `GET /itens/sugestoes?q=` | JSON com até 8 sugestões da família |
| `POST /itens` | Aceita `brand`, `isPackage`, `packageQuantity`, `packageUnit`, preço/mercado opcionais |
| `POST /itens/:id/editar` | Aceita marca e embalagem |
| `POST /itens/:id/precos` | Registra preço visto/pago manual |
| `GET /itens/:id/precos` | Histórico unificado + formulário de registro |

## Tela

- Formulário do item: **Produto (nome-base)** + marca (opcional), checkbox discreto “É embalagem” e, quando marcado, “Conteúdo: [800] [g]”.
- Preço opcional no cadastro; ao digitar, aparece o mercado (select com cadastrados + texto para novo).
- Sugestões: `<datalist>` no servidor (sem JS) e lista enriquecida com JS (último preço/mercado), casando pelo **nome-base do produto**.
- No carrinho e no histórico: “2 × 800 g” e custo por kg quando aplicável.
- Página de preços: origem (compra ou registro), mercado, tipo e sparkline.

## Subtarefas

- [x] **M12-1 — Migration 006, backfill, snapshots e view unificada**
  - `product_name` com backfill `= name`, `brand`, `is_package`, `package_quantity`/`package_unit`;
  - índice `items (family_id, lower(btrim(product_name)))`;
  - `stores`, `purchases.store_id` e snapshot da embalagem em `purchase_items`;
  - `price_observations` e view `item_price_history`.
- [x] **M12-2 — Modelos: produto (nome-base), marca, embalagem, observação e normalização**
- [x] **M12-3 — Repositórios: stores, observações, histórico e sugestões por produto**
- [x] **M12-4 — Serviços/rotas: item com preço, registrar preço, sugestões JSON**
- [x] **M12-5 — Views: campos de produto/marca/embalagem, datalist e formulário de preço**
- [x] **M12-6 — JS: autocomplete, revelar mercado ao digitar preço**
- [x] **M12-7 — Normalização por conteúdo no mesmo item (preços e comparador M11)**
- [x] **M12-8 — Testes, validação, docs e commit**

## Arquivos afetados

- `src/db/migrations/006_prices_stores.sql`
- `src/models/constants.js`
- `src/models/item.model.js`
- `src/models/price.model.js`
- `src/models/price-observation.model.js` (novo)
- `src/models/store.model.js` (novo)
- `src/repositories/stores.repo.js` (novo)
- `src/repositories/price-observations.repo.js` (novo)
- `src/repositories/items.repo.js`
- `src/repositories/purchases.repo.js`
- `src/repositories/reports.repo.js`
- `src/services/item.service.js`
- `src/services/price.service.js`
- `src/routes/items.routes.js`
- `src/views/items/index.ejs`
- `src/views/items/form.ejs`
- `src/views/items/prices.ejs`
- `src/views/partials/item-fields.ejs`
- `src/views/purchases/cart.ejs`
- `src/views/partials/cart-item.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js`
- `tests/models.test.js`
- `tests/services.test.js`

## Critérios de aceite

- [x] Preço visto salvo na lista com mercado existente ou novo, sem abrir compra.
- [x] Mercado reutilizável; caixa/espaço não duplicam (acentos seguem distintos por decisão).
- [x] Nome-base (`product_name`), marca e embalagem ficam no item e aparecem no carrinho e no histórico.
- [x] Sugestões ao digitar casam pelo nome-base e preenchem marca/embalagem/último preço.
- [x] “2 × 800 g” soma 1,6 kg e o custo por kg continua comparável.
- [x] Sugestões ao digitar preenchem os campos; funcionam sem JS via `datalist`.
- [x] Preço novo atualiza último/menor preço.
- [x] Escopo por família, CSRF e 404.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Mercado duplicado | índice único em `lower(btrim(name))` + normalização |
| Histórico fragmentado | preço por item + mercado; snapshot do nome |
| Preço pago duplicado | compras entram só pela view; observação é manual |
| Autocomplete lento | índice em `lower(name)`, `LIMIT 8`, debounce |
| Backfill errado | validar contagens antes/depois |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada e aprovada (renumerada para M12) | — |
| 2026-12-06 | M12-1 | Plano apresentado e autorizado; deduplicação de mercado definida como caixa + espaços (sem acento e sem extensão nova) | — |
| 2026-12-06 | M12-1 | Migration `006_prices_stores.sql` criada: `stores`, `purchases.store_id`, produto/marca/embalagem no item, snapshot em `purchase_items`, `price_observations` e view `item_price_history` | 5 mercados para 5 compras (todas com `store_id`), 13 itens com `product_name`, view com 15 linhas; duplicata por caixa/espaço barrada e acento distinto aceito; observação de teste apareceu na view; `npm test` 34/34 |
| 2026-12-06 | M12-2 | Ajuste autorizado: `items.name` passa a ser o próprio produto (nome-base); marca e embalagem são atributos separados exibidos na linha | — |
| 2026-12-06 | M12-2 | `item.model` ganhou produto/marca/embalagem; novos `store.model` e `price-observation.model`; `price.model` lê a view unificada; constantes de mercado/tipo de preço | `npm test` 39/39 (5 testes novos de modelos) |
| 2026-12-06 | M12-3 | Repositórios: item com produto/marca/embalagem, compra com `store_id`, snapshot no lote/novo item, `stores.findOrCreate`, `price-observations.create`, histórico unificado e sugestões | `npm test` 39/39; script transacional confirmou mercado sem duplicar, item “Leite integral”/Italac/1 L, observação 2×R$4,99 = R$9,98 e sugestão com último preço |
| 2026-12-06 | M12-4 | Services/rotas: item com preço atômico, `price.registerObservation`, mercados em compras, sugestões JSON e re-render de erros | HTTP: item “Leite integral M12”/Italac/1 L + R$4,99 visto em mercado normalizado; segundo preço pago R$5,49 reaproveitou o mercado; página mostrou os dois; contadores restaurados (13 itens, 5 mercados, 0 observações); `npm test` 39/39 |
| 2026-12-06 | M12-5 | Views: produto com datalist, marca, embalagem, bloco de preço visto, formulário de registro, origem/embalagem nos preços e marca/embalagem na lista/carrinho/histórico; CSS novo | HTTP 200 em lista, carrinho, edição e preços; item “Leite integral UI M12”/Ninho/2×800 g apareceu na lista, carrinho e histórico com R$6,49/R$12,98; contadores restaurados; `npm test` 39/39 |
| 2026-12-06 | M12-6 | JS progressivo: autocomplete `/itens/sugestoes` com debounce, preenchimento de marca/embalagem/último preço, revelação de embalagem e mercado; datalist mantido como fallback | HTML com contratos `data-*`; JS/CSS servidos com `?v=20261206-7`; endpoint JSON já validado; `npm test` 39/39 |
| 2026-12-06 | M12-7 | `UNIT_GROUPS` + `price.model.normalizedPrice`; histórico mostra normalizado; `/comparar` aceita `count` e prefill de embalagem; link do carrinho usa conteúdo + quantidade | Item 2×800 g/R$12,98 mostrou **R$ 8,11/kg**; prefill `800 g` + `count=2` + `12,98`; link do carrinho `quantity=800&unit=g&count=2`; `npm test` 40/40; dados de teste removidos |
| 2026-12-06 | M12-8 | Teste de integração do M12, revisão final, docs e commit | `npm test` **41/41**; fluxos HTTP de produto/embalagem/preço/mercado; preço sem mercado → 400 sem criar item; preço inválido → 400 sem observação; item de outra família → 404; contadores restaurados (13 itens, 5 mercados, 0 observações); sem navegador redimensionável, 320 px/teclado validados por CSS/estrutura |
