# CONTEXT — src/services/

## Objetivo

Regras de negócio. Orquestram models e repositories, sem conhecer HTTP (`req`/`res`). Recebem dados simples e devolvem dados simples ou lançam erros de domínio.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `auth.service.js` | `register` (valida, gera hash, cria família + usuário + seed em uma transação) e `login` (comparação com bcryptjs e mensagem genérica) |
| `family.service.js` | `generateInviteCode`, `createFamily`, `getOverview`, `renameFamily`, `rotateInviteCode`, `getJoinContext`, `joinByCode` |
| `category.service.js` | `listCategories`, `createCategory`, `renameCategory`, `removeCategory` (nome único por família, remoção preserva itens) |
| `item.service.js` | `getBoard` (lista + grupos + filtros + mercados + sugestões), `getItem`, `getItemForm`, `createItem` (produto/marca/embalagem e preço visto opcional na mesma transação), `updateItem`, `removeItem`, `reactivateItem`, `searchProductSuggestions` e helpers de valores de formulário |
| `purchase.service.js` | `getStartContext`, `getOpenSummary`, `getCart` (carrinho aberto ou tela de início, filtros e último preço), `startCart`/`startPurchase` (cria/reaproveita mercado e grava `store_id`), `saveCart` (lote transacional), `addItemToCart` (cria item com produto/marca/embalagem e já o coloca no carrinho), `markItemBought`, `finishCart`, `updateStore` (reaproveita mercado), `cancelCart` e fluxos antigos |
| `history.service.js` | `listPurchases` (compras finalizadas da família) e `getPurchase` (detalhe: itens, grupos por categoria e resumo; só compras `finished`) |
| `price.service.js` | `getItemPrices` (item escopado pela família, preços pagos/vistos, melhor loja, resumo, sparkline, mercados e, com filtros, variantes/seções/melhor oferta do produto), `registerObservation` (preço manual visto/pago, mercado existente ou novo, snapshot da embalagem, transação opcional), `normalizeVariantFilters` e `buildSparkline`. Também alimenta o painel da calculadora em `/comparar` |

## Regras de domínio implementadas

- **Registro** cria usuário e família na mesma transação; se qualquer passo falhar, nada é gravado.
- Família nova recebe nome padrão `Família de {primeiro nome}` e as 11 categorias via `seed_family_categories`.
- **Uma família por usuário.** Trocar é permitido apenas quando ele é o **único membro** da família atual.
- Se a família atual tiver itens, a troca exige `confirm` explícito; a família antiga é apagada em cascata.
- Login inválido sempre devolve a mesma mensagem ("E-mail ou senha inválidos") e usa um hash fictício quando o e-mail não existe (reduz diferença de tempo).
- Código de convite: 8 caracteres, gerado com `crypto.randomBytes`, sem reutilizar código existente.
- **Categoria** é única por família (case-insensitive); duplicata vira `ValidationError` no campo `name`.
- **Remover categoria** não apaga itens: eles passam para "Sem categoria" (`ON DELETE SET NULL`).
- **Item** sempre escopado pela família do usuário; categoria de outra família é rejeitada.
- O autor (`created_by`) é definido na criação e **nunca** muda na edição.
- Lista pendente é agrupada por categoria na ordem de `position` (com "Sem categoria" por último) e, dentro do grupo, por prioridade e criação.
- Filtros por categoria, prioridade e autor são combináveis; IDs inválidos na query são ignorados, não repassados ao SQL.
- **Compra** copia os itens pendentes no início e sincroniza novamente a cada abertura do checklist, então itens criados durante a compra entram nela.
- Só existe **uma compra aberta por família** (índice único `purchases_one_open`); tentar abrir outra vira `ConflictError`.
- Iniciar compra sem itens pendentes é `ValidationError`; iniciar com compra aberta redireciona para a existente.
- **Finalizar** dá baixa só nos itens comprados (`status = 'bought'`, `bought_at`, quantidade usada). Não comprados e sem marcação continuam `pending`.
- O preço do item não comprado fica gravado como "preço visto" no histórico da compra.
- **Cancelar** apaga a compra (e seus `purchase_items` por cascade) e mantém os itens pendentes.
- Compra finalizada não aceita edição: `getPurchase` e `saveItemState` respondem `ConflictError`.
- **Carrinho** é a compra aberta: `/carrinho` cria/reabre a mesma entidade, sem tabela nova. Loja vazia vira “Mercado”.
- A lista do carrinho sincroniza itens pendentes, filtra por categoria/prioridade/autor/busca/situação e traz o último preço da view `item_prices`.
- O **preço unitário** vem do formulário; o total da linha e o total previsto são calculados em centavos pelo model. `purchase_items.price` continua sendo o total da linha.
- O total previsto soma só `bought IS TRUE` (“No carrinho”); “Não peguei” e “A decidir” ficam fora.
- O lote é validado antes da transação e é todo-ou-nada; erros são mapeados por `itemId` em `err.itemErrors`.
- `addItemToCart` grava o item em `items` (lista) e a linha em `purchase_items` como “No carrinho” na mesma transação; com `atalho=1`, só o nome é obrigatório e o preço só entra se vier preenchido.
- `markItemBought` reaproveita `saveCart` com `bought_<id>=true`; os demais valores do lote também são salvos.
- A unidade alterada no carrinho vale só para aquela compra (`purchase_items.unit`); o item da lista mantém a dele.
- `finishCart` salva o lote, finaliza e dá baixa nos itens “No carrinho” na mesma transação; cancelar apaga só a compra e mantém os itens pendentes.
- **Calculadora (M11)** não tem service próprio: a rota `GET /comparar` usa `priceService.getItemPrices` para o histórico e para o prefill; o cálculo A × B acontece no navegador e nada é persistido.
- **Item com preço (M12)**: `createItem` grava item + observação “visto” na mesma transação quando `price` vem preenchido; se a observação falhar, o item não é criado. O mercado é obrigatório nesse caso.
- **Mercado**: `purchase.service` e `price.service` usam `stores.findOrCreate`, então o mesmo mercado (caixa/espaço) é reutilizado em compras e observações.
- **Observação manual**: `registerObservation` valida item/família, resolve `storeId` da família ou cria pelo nome, aplica unidade/quantidade/embalagem do item como defaults e grava `observed_by`.
- **Comparação do produto (M13)**: `getItemPrices(user, id, filters)` só busca variantes quando o terceiro argumento é passado; normaliza `marca`/`mercado`/`tipo`/`periodo`/`ordem` (inválidos viram `null`/`preco`), agrupa por base e devolve `variantSections`, `variantBrands` e `hasMultipleBases`. O `/comparar` continua chamando sem filtros.

## Contrato

```js
async function joinByCode(user, { code, confirm }) { ... }
```

- Nunca receber `req`/`res`.
- Erros esperados vêm de `models/errors.js`.
- Serviços que abrem transação usam `db.withTransaction`.

## Depende de / é usado por

- Depende de: `models/`, `repositories/`, `db/` e `config/env.js` (auth).
- Usado por: `routes/`.

## Armadilhas

- Não duplicar validação do model; usar o model e complementar só o que exige banco.
- `joinByCode` valida o contexto antes de abrir a transação; o `DELETE` da família antiga só pode ocorrer depois de mover o usuário.
- `bcrypt.hashSync` no topo do `auth.service` gera o hash fictício uma vez, no boot (custa ~300 ms).
- Em `category.service`/`item.service`, valide o UUID **antes** de consultar e sempre passe `family_id`; consulta sem escopo é falha de segurança.
- `item.service.getBoard` não renderiza nem conhece `req`/`res`: recebe a query string já como objeto simples.
- `valuesFromBody`/`valuesFromItem`/`emptyValues` existem para a view reexibir o formulário; não são regra de negócio.
- Em `purchase.service`, valide a loja **antes** de abrir a transação; a checagem de compra aberta e a contagem de pendentes acontecem dentro dela.
- `finishPurchase` e `startPurchase` são transacionais; `cancelPurchase` depende do `DELETE` com `status = 'open'` para não apagar histórico por engano.
- `saveItemState` valida situação/quantidade/preço no model antes de chamar o repositório; o repositório repete o escopo de família e status no SQL.
- `getPurchase`/`getCart` sincronizam itens pendentes a cada abertura; é intencional e idempotente.
- O carrinho não guarda estado de filtro no banco: os filtros vêm da query string e são repassados pelo formulário em lote.
- `saveCart`/`finishCart` validam o lote fora da transação e releem a compra dentro dela; isso evita gravar em carrinho finalizado por corrida.
- O formulário em lote usa `itemId` + `bought_<id>`, `quantity_<id>`, `unitPrice_<id>` e `note_<id>`; itens dentro de `<details>` fechados continuam sendo enviados.
