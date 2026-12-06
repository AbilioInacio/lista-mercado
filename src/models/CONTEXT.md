# CONTEXT — src/models/

## Objetivo

Camada de **domínio**: entidades em JavaScript puro, com validação, normalização e erros de aplicação. Não conhece banco, SQL, `req` ou `res`.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `errors.js` | `AppError` + `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409), `TooManyRequestsError` (429). Carregam `status`, `code` e `fieldErrors` |
| `constants.js` | `PRIORITIES` (1 alta, 2 média, 3 baixa), `PRIORITY_LABELS`, `PRIORITY_BY_KEY`, `UNITS` (`un, kg, g, L, ml, pct`), limites de item, categoria e compra (`PURCHASE_LIMITS`) e `isUuid` |
| `user.model.js` | `normalizeName`, `normalizeEmail`, `validateRegistration`, `validateLogin`, `fromRow`, `toPublic`. `fromRow(row, { withSecret: true })` inclui `passwordHash` só para o login |
| `family.model.js` | `normalizeFamilyName`, `normalizeInviteCode`, `isValidInviteCode`, `validateFamilyName`, `defaultFamilyName`, `fromRow` |
| `category.model.js` | `normalizeName`, `validateCategoryName` (2–40 caracteres), `fromRow` (inclui `itemCount` quando a query trouxer `item_count`) |
| `item.model.js` | `normalizeName`, `normalizeNotes`, `parseQuantity`, `parsePriority`, `canonicalQuantity`, `formatQuantity`, `validateItem`, `validateQuickItem` (atalho “só adicionar”: só o nome obrigatório, resto em defaults) e `fromRow` |
| `purchase.model.js` | `validateStart` (loja opcional com padrão “Mercado” + observação), `validateChecklistItem` (checklist antiga), `validateCartEntry` (situação, quantidade, unidade, preço unitário e observação), `parsePrice`/`formatPrice`, `moneyToCents`, `centsToDecimal`, `quantityToMilli`, `lineTotalCents`, `parseBought`, `safeNextPath` (redirect interno do “Salvar e sair”), leitura de lote (`entriesFromCartBody`, `cartValuesFromBody`), conversores de compra, item (inclui último preço e unidade da compra) e resumo (total previsto), formatadores de data e helpers de formulário |
| `report.model.js` | `fromHistoryRow` (nº de itens, contagens por situação e total gasto para a lista do histórico) |
| `price.model.js` | `toCents` (dinheiro em string → centavos inteiros só para cálculo), `fromPriceRow` (linha da view `item_prices`: pago/visto, total, quantidade e unitário em texto) e `fromStorePriceRow` (melhor unitário por loja) |
| `comparison.model.js` | Comparador temporário: grupos massa/volume/contagem, normalização para R$/kg, R$/L e R$/un, rendimento/custo de uso, melhor oferta, classificação e diferença percentual; leitura das até seis linhas do formulário |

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
- **Comparação**: as ofertas precisam usar a mesma base (massa kg/g, volume L/ml ou contagem un/pct); misturar bases é erro claro.
- Preço normalizado e custo de uso são calculados em centavos inteiros por kg, L ou un. Com rendimento, o custo de uso usa a quantidade de uso; sem rendimento, usa a própria embalagem.
- O comparador não persiste nada e exige pelo menos duas ofertas preenchidas; até seis linhas são aceitas.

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
