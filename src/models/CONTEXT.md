# CONTEXT — src/models/

## Objetivo

Camada de **domínio**: entidades em JavaScript puro, com validação, normalização e erros de aplicação. Não conhece banco, SQL, `req` ou `res`.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `errors.js` | `AppError` + `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409), `TooManyRequestsError` (429). Carregam `status`, `code` e `fieldErrors` |
| `user.model.js` | `normalizeName`, `normalizeEmail`, `validateRegistration`, `validateLogin`, `fromRow`, `toPublic`. `fromRow(row, { withSecret: true })` inclui `passwordHash` só para o login |
| `family.model.js` | `normalizeFamilyName`, `normalizeInviteCode`, `isValidInviteCode`, `validateFamilyName`, `defaultFamilyName`, `fromRow` |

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

## Depende de / é usado por

- Depende de: `errors.js` apenas.
- Usado por: `services/`, `repositories/` e middlewares.

## Armadilhas

- Não colocar regra que dependa de banco aqui (ex.: "e-mail já existe").
- `defaultFamilyName` corta o primeiro nome em 45 caracteres para respeitar o limite de 60 do nome da família.
