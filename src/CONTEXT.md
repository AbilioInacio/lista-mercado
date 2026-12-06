# CONTEXT — src/

## Objetivo

Código da aplicação Express + EJS. Aqui vive o monólito renderizado no servidor.

## O que cada arquivo/pasta faz

| Caminho | Papel |
| --- | --- |
| `app.js` | Cria o app Express, registra `helmet`, body parser, estáticos, a rota `/` placeholder, health, 404 e erro |
| `server.js` | Bootstrap: valida conexão, roda migrations se `RUN_MIGRATIONS=true`, sobe o servidor e trata SIGINT/SIGTERM |
| `config/` | `env.js`: leitura e validação de variáveis de ambiente |
| `db/` | Pool Postgres, runner de migrations, schema e seed de categorias |
| `models/` (a criar) | Entidades de domínio em JS puro + validação e constantes |
| `repositories/` (a criar) | Único lugar com SQL |
| `services/` (a criar) | Regras de negócio |
| `routes/` | Rotas HTTP; hoje só `health.routes.js` |
| `middleware/` | Tratamento de erro; auth/flash/csrf chegam no M1 |
| `views/` | Templates EJS (partials, placeholder, erros) |
| `public/` | CSS e, futuramente, JS/manifest PWA |

## Fluxo de uma requisição

```
server.js → app.js → middleware (auth/locals/csrf) → routes/*.js → services/*.js
          → models/*.js (validação) → repositories/*.js (SQL) → Postgres
          → views/*.ejs (render) ou redirect + flash
```

Hoje o fluxo é reduzido: `app.js → health.routes.js` ou `app.js → error.js`.

## Responsabilidades

- Manter a separação de camadas do `AGENTS.md`: rota não tem SQL, service não conhece `req`/`res`, model não conhece banco.
- Nenhuma consulta sem filtro por `family_id` (exceto login/registro/catálogo global).

## Depende de / é usado por

- Depende do Postgres (via `db/`) e das variáveis de `config/`.
- Ponto de entrada do processo: `src/server.js`.

## Armadilhas

- Não criar lógica de negócio em `routes/`.
- Não importar `pg` fora de `db/` e `repositories/`.
- `views/` nunca recebe objeto cru do banco sem passar pelo model.
- `app.js` não deve executar migrations; isso é papel de `server.js`.
