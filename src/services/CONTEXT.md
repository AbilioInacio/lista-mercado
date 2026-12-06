# CONTEXT — src/services/

## Objetivo

Regras de negócio. Orquestram models e repositories, sem conhecer HTTP (`req`/`res`). Recebem dados simples e devolvem dados simples ou lançam erros de domínio.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `auth.service.js` | `register` (valida, gera hash, cria família + usuário + seed em uma transação) e `login` (comparação com bcryptjs e mensagem genérica) |
| `family.service.js` | `generateInviteCode`, `createFamily`, `getOverview`, `renameFamily`, `rotateInviteCode`, `getJoinContext`, `joinByCode` |

Planejados: `category.service.js`, `item.service.js`, `purchase.service.js`, `price.service.js`, `stats.service.js`.

## Regras de domínio implementadas

- **Registro** cria usuário e família na mesma transação; se qualquer passo falhar, nada é gravado.
- Família nova recebe nome padrão `Família de {primeiro nome}` e as 11 categorias via `seed_family_categories`.
- **Uma família por usuário.** Trocar é permitido apenas quando ele é o **único membro** da família atual.
- Se a família atual tiver itens, a troca exige `confirm` explícito; a família antiga é apagada em cascata.
- Login inválido sempre devolve a mesma mensagem ("E-mail ou senha inválidos") e usa um hash fictício quando o e-mail não existe (reduz diferença de tempo).
- Código de convite: 8 caracteres, gerado com `crypto.randomBytes`, sem reutilizar código existente.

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
