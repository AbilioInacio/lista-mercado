# CONTEXT — src/models/

## Objetivo

Camada de **domínio**: entidades do app em JavaScript puro, com validação, normalização e constantes. Não conhece banco de dados, SQL, `req` ou `res`. É a camada que faltava no desenho inicial.

## O que cada arquivo vai fazer

| Arquivo (a criar) | Responsabilidade |
| ----------------- | ---------------- |
| `constants.js` | `PRIORITIES` (1 alta, 2 média, 3 baixa), `UNITS` (un, kg, g, L, ml, pct), `ITEM_STATUS` (pending, bought), `PURCHASE_STATUS` (open, finished) |
| `item.model.js` | `createItem(input)`, `updateItem(item, patch)`, `fromRow(row)`, `toRow(item)`, `validateItem(item)`. Normaliza nome, unidade e prioridade |
| `category.model.js` | `createCategory`, `validateCategory`, `fromRow`, `toRow`. Normaliza nome (trim, colapsa espaços) |
| `purchase.model.js` | `createPurchase`, `finishPurchase`, `validatePurchase`, `fromRow`, `toRow` |
| `purchase-item.model.js` | `createPurchaseItem`, `markBought`, `markNotBought`, `setPrice`, `validatePurchaseItem` |
| `user.model.js` | `createUser`, `validateUser` (e-mail, nome, senha), `fromRow`, `toPublic` (nunca expõe `password_hash`) |
| `family.model.js` | `createFamily`, `normalizeInviteCode`, `validateFamily` |

## Contrato comum

Cada model exporta funções puras no formato:

```js
function createX(input) {
  // valida, normaliza e devolve o objeto pronto
}
function fromRow(row) {
  // converte snake_case do banco para camelCase do domínio
}
function toRow(entity) {
  // converte camelCase do domínio para snake_case do banco
}
```

Erros de validação são lançados como `ValidationError` (definido em `src/models/errors.js`, a criar) com `field` e `message`.

## Regras

- **Nenhum** `require('pg')` ou SQL nesta pasta.
- Não receber `req`/`res`.
- Dinheiro/quantidade chegam como string ou número e são normalizados; nunca usar `float` para dinheiro.
- Prioridade e unidade são validadas contra as constantes.
- `user.model.js` nunca devolve `password_hash` em `toPublic`.

## Depende de / é usado por

- Depende de: nada além de JS puro (e `errors.js`).
- Usado por: `services/` (validação) e `repositories/` (`fromRow`/`toRow`).

## Armadilhas

- Não colocar regra de negócio que precise de banco aqui (ex.: "só um admin pode...").
- Não duplicar validação no HTML e considerar suficiente: o model é a fonte da verdade.
