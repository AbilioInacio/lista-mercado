# CONTEXT — src/models/

## Objetivo

Camada de **domínio**: entidades em JavaScript puro, com validação, normalização e erros de aplicação. Não conhece banco, SQL, `req` ou `res`.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `errors.js` | `AppError` + `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409), `TooManyRequestsError` (429). Carregam `status`, `code` e `fieldErrors` |
| `constants.js` | `PRIORITIES`, `PRIORITY_LABELS`, `PRIORITY_BY_KEY`, `UNITS` (`un, kg, g, L, ml, m, cm, pct`), `UNIT_GROUPS` (grupo/fator para normalizar por kg/L/m/un), `UNIT_GROUP_LABELS` (massa/volume/comprimento/contagem), limites de item/categoria/compra/mercado/observação, `PRICE_KINDS`/`PRICE_KIND_VALUES`/`PRICE_KIND_LABELS` e `isUuid` |
| `user.model.js` | `normalizeName`, `normalizeEmail`, `validateRegistration`, `validateLogin`, `fromRow`, `toPublic`. `fromRow(row, { withSecret: true })` inclui `passwordHash` só para o login |
| `family.model.js` | `normalizeFamilyName`, `normalizeInviteCode`, `isValidInviteCode`, `validateFamilyName`, `defaultFamilyName`, `fromRow` |
| `category.model.js` | `normalizeName`, `validateCategoryName` (2–40 caracteres), `fromRow` (inclui `itemCount` quando a query trouxer `item_count`) |
| `item.model.js` | `normalizeName`, `normalizeNotes`, `parseQuantity`, `parsePriority`, `parseIsPackage`, `canonicalQuantity`, `formatQuantity`, `validateItem` (inclui produto/nome-base, marca e embalagem), `validateQuickItem` (atalho “só adicionar”: só o nome obrigatório, resto em defaults) e `fromRow` (expõe `productName`, `brand`, `packageText`...) |
| `purchase.model.js` | `validateStart` (loja opcional com padrão “Mercado” + observação), `validateChecklistItem` (checklist antiga), `validateCartEntry` (situação, quantidade, unidade, preço unitário e observação), `parsePrice`/`formatPrice`, `moneyToCents`, `centsToDecimal`, `quantityToMilli`, `lineTotalCents`, `parseBought`, `safeNextPath` (redirect interno do “Salvar e sair”), leitura de lote (`entriesFromCartBody`, `cartValuesFromBody`), conversores de compra (inclui `storeId`), item (inclui último preço, unidade da compra e snapshot da embalagem) e resumo (total previsto), formatadores de data e helpers de formulário |
| `report.model.js` | `fromHistoryRow` (nº de itens, contagens por situação e total gasto para a lista do histórico) |
| `price.model.js` | `toCents`, `normalizedPrice` (preço por kg/L/m/un, incluindo `quantidade × conteúdo`), `fromPriceRow`, `fromStorePriceRow`, `fromVariantRow` (histórico + marca/embalagem), `sortVariants` (preço/recente/marca/mercado) e `groupVariantsByBase` (seções e melhor oferta por base) |
| `store.model.js` | `normalizeName` (trim + colapso de espaços), `validateStoreName` (2–80) e `fromRow` |
| `price-observation.model.js` | `normalizeKind`, `validateObservation` (mercado, visto/pago, preço unitário, quantidade, unidade, conteúdo de embalagem e observação), `fromRow`, `emptyValues` e `valuesFromBody` |

## Contrato

- `validateX(input)` lança `ValidationError({ campo: 'mensagem' })` ou devolve dados normalizados.
- `fromRow(row)` converte `snake_case` do banco para `camelCase` do domínio.
- Nenhuma função acessa banco ou sessão.

## Regras

- **Nunca** `require('pg')` ou SQL nesta pasta.
- Não receber `req`/`res`.
- `password_hash` nunca sai em `toPublic`; só `fromRow` com `withSecret`.
- Validação é a fonte da verdade, mesmo que o HTML também valide.
- Código de convite: 8 caracteres, alfabeto sem `I`, `O`, `0`, `1`.
- Senha: 8 a 72 caracteres (limite do bcrypt).
- **Quantidade** é validada e devolvida como **string decimal** (aceita vírgula), nunca `Number` de domínio; o banco usa `numeric(10,3)`.
- Prioridade só aceita `1`, `2`, `3` ou as chaves `alta`, `media`/`média`, `baixa`.
- Observação: até 500 caracteres; vazia vira `null`.
- **Preço** é dinheiro: validado e devolvido como string com 2 casas (`"12.50"`), aceitando `12,50`, `12.50` e `1.234,56`.
- No **carrinho**, o formulário informa o **preço unitário**; o total da linha (`price`) é calculado em centavos inteiros pela quantidade em milésimos e arredondado ao centavo.
- No checklist antigo (M3), o formulário ainda envia o **total da linha**; o repositório deriva o unitário para manter a compatibilidade.
- Situação no carrinho: `true` = “No carrinho”, `false` = “Não peguei”, vazio = “A decidir”; valor desconhecido é erro.
- A **unidade** do item no carrinho é validada contra `UNITS` e viaja no lote (`unit_<id>`); a padrão é `un`.
- `safeNextPath` só aceita caminho interno começando com `/` (bloqueia `//`, `\`, quebra de linha e URL absoluta).
- O lote do carrinho é todo-ou-nada: se qualquer item falhar, o service devolve erros por `itemId` e nada é gravado.
- `m` e `cm` (comprimento) entraram no M11 e valem também no cadastro de itens e no item da compra; a normalização da calculadora fica no frontend, não nesta camada.
- **Produto (nome-base)**: `items.name` e `items.product_name` são o mesmo produto (ex.: “Leite integral”); marca e embalagem são atributos separados. O formulário novo envia `productName`; `name` fica por compatibilidade e recebe o mesmo valor.
- **Embalagem**: quando `isPackage` é verdadeiro, `packageQuantity` (> 0) e `packageUnit` (unidade válida) são obrigatórios; sem o marcador, os dois ficam `null`.
- **Mercado**: nome normalizado com trim e colapso de espaços; caixa/espaço não duplicam. Acentos continuam distintos (decisão do M12).
- **Observação de preço**: `kind` é `seen` (visto) ou `paid` (pago); preço é unitário (string com 2 casas), quantidade > 0, unidade válida e embalagem opcional em par quantidade + unidade.
- **Normalização**: com embalagem, o conteúdo é `quantidade × packageQuantity` na unidade do conteúdo; sem embalagem, usa `quantity` + `unit`. O resultado é exibido por kg/L/m/un (ou por 100 quando fica abaixo de R$ 0,10).
- **Comparação do produto (M13)**: variantes agrupam por `UNIT_GROUPS` (massa/volume/comprimento/contagem); a melhor de cada seção é o menor normalizado (empate pela data mais recente). Sem base válida, a linha vai para “outros” e não concorre ao destaque.

## Depende de / é usado por

- Depende de: `errors.js` e `constants.js`.
- Usado por: `services/`, `repositories/` e middlewares.

## Armadilhas

- Não colocar regra que dependa de banco aqui (ex.: "e-mail já existe", "categoria existe na família").
- `defaultFamilyName` corta o primeiro nome em 45 caracteres para respeitar o limite de 60 do nome da família.
- `parseQuantity` não pode virar `float`: o retorno é sempre a string canônica.
- `formatQuantity` remove zeros à direita (`1,500` → `1,5`); a exibição usa vírgula.
- `parsePrice`/`formatPrice` também trabalham com string; nunca converter preço para `Number` de domínio.
- No checklist, quantidade e preço sempre acompanham a situação (`bought`), porque o preço pode ser "pago" ou apenas "visto".
