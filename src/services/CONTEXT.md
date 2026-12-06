# CONTEXT — src/services/

## Objetivo

Regras de negócio. Orquestram models e repositories, sem conhecer HTTP (`req`/`res`). Recebem dados simples e devolvem dados simples ou lançam erros de domínio.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `auth.service.js` | `register` (valida, gera hash, cria família + usuário + seed em uma transação) e `login` (comparação com bcryptjs e mensagem genérica) |
| `family.service.js` | `generateInviteCode`, `createFamily`, `getOverview`, `renameFamily`, `rotateInviteCode`, `getJoinContext`, `joinByCode` |
| `category.service.js` | `listCategories`, `createCategory`, `renameCategory`, `removeCategory` (nome único por família, remoção preserva itens) |
| `item.service.js` | `getBoard` (lista + grupos + filtros), `getItem`, `getItemForm`, `createItem`, `updateItem`, `removeItem`, helpers de valores de formulário |

Planejados: `purchase.service.js`, `price.service.js`, `stats.service.js`.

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
