# CONTEXT — src/services/

## Objetivo

Regras de negócio do app. Orquestram models e repositories, sem conhecer HTTP (`req`/`res`). Recebem dados simples e devolvem dados simples ou lançam erros de domínio.

## O que cada arquivo vai fazer

| Arquivo (a criar) | Responsabilidade |
| ----------------- | ---------------- |
| `auth.service.js` | Registrar (hash bcrypt), autenticar, validar sessão |
| `family.service.js` | Criar família, gerar/validar código de convite, entrar por código, listar membros |
| `category.service.js` | Garantir seed padrão, criar/renomear/remover categoria, impedir duplicata |
| `item.service.js` | Criar/editar/remover item, reativar comprado, validar prioridade/unidade |
| `purchase.service.js` | Iniciar compra (uma aberta por família), sincronizar pendentes, marcar item, finalizar |
| `price.service.js` | Registrar preço pago/visto, calcular preço unitário, série histórica para gráfico |
| `stats.service.js` | Total gasto por compra, gasto por categoria, contagem de pendentes |

## Regras de domínio centrais

- **Uma compra aberta por família.** Se já existir, retornar a existente em vez de criar outra.
- **Iniciar compra** copia todos os itens `pending` para `purchase_items` com `bought = NULL`.
- **Finalizar compra**: itens com `bought = true` → `items.status = 'bought'` e `bought_at = now()`; os demais continuam `pending`.
- **Reativar item**: `status = 'pending'`, limpa `bought_at`, mantém o histórico de preços.
- **Preço** é opcional. `unit_price = price / quantity` quando `quantity > 0`.
- **Acesso**: toda operação valida que o item/compra pertence ao `family_id` do usuário.

## Contrato

```js
async function startPurchase(user, { storeName }) { ... }
```

- Nunca receber `req`/`res`.
- Erros esperados: `ValidationError`, `NotFoundError`, `ForbiddenError`, `ConflictError` (`src/services/errors.js`, a criar).
- Serviços que abrem transação usam `db.withTransaction`.

## Depende de / é usado por

- Depende de: `models/`, `repositories/`, `db/`.
- Usado por: `routes/`.

## Armadilhas

- Não duplicar validação do model; usar o model e complementar só o que exige banco.
- Cuidado com dupla finalização de compra: verificar `status = 'open'` dentro da transação.
- Totais devem ser calculados no SQL (`SUM`) quando possível, não em JS.
