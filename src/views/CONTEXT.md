# CONTEXT — src/views/

## Objetivo

Templates EJS renderizados no servidor. Só apresentação: recebem dados prontos das rotas e montam HTML. Mobile-first, PT-BR.

## Composição

Não há biblioteca de layout. Cada página inclui `partials/head.ejs` (abre `<html>`, `<head>` e `<main>`) e `partials/footer.ejs` (fecha `<main>`, adiciona rodapé e fecha o documento).

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `partials/head.ejs` | `<!doctype>`, meta viewport, título, CSS e abertura do `<main>` |
| `partials/footer.ejs` | Rodapé e fechamento de `<main>`, `<body>` e `<html>` |
| `em-breve.ejs` | Placeholder da rota `/` até o M1 |
| `errors/404.ejs` | Página de rota inexistente |
| `errors/500.ejs` | Página de erro interno (mostra a mensagem só fora de produção) |
| `partials/nav.ejs` | (a criar no M1) navegação principal |
| `partials/flash.ejs` | (a criar no M1) mensagens de sucesso/erro |
| `partials/item-card.ejs` | (a criar no M2) card de item |
| `partials/empty-state.ejs` | (a criar no M5) estado vazio reutilizável |
| `auth/login.ejs`, `auth/registro.ejs` | (a criar no M1) autenticação |
| `family/index.ejs` | (a criar no M1) membros e código de convite |
| `items/index.ejs`, `items/form.ejs`, `items/prices.ejs` | (a criar no M2/M4) lista, formulário e histórico de preço |
| `purchases/new.ejs`, `purchases/show.ejs` | (a criar no M3) iniciar e checklist da compra |
| `history/index.ejs`, `history/show.ejs` | (a criar no M4) compras finalizadas |
| `categories/index.ejs` | (a criar no M2) categorias |

## Convenções

- Escapar sempre com `<%= %>` para dados do usuário; `<%- %>` só para includes.
- Nenhuma consulta ao banco ou regra de negócio dentro da view.
- Formatação de dinheiro/data em helpers (`partials`/`helpers.js`, a criar no M2) expostos em `res.locals`.
- Todo formulário POST deve incluir `<input type="hidden" name="_csrf" value="<%= csrfToken %>">` a partir do M1.
- O CSP do `helmet` permite `'self'` para scripts e `'unsafe-inline'` para estilos; não usar script inline.

## Depende de / é usado por

- Depende de `res.locals` (user, family, flash, csrfToken) e dos helpers.
- Usado por `routes/` e `middleware/error.js`, via `res.render`.

## Armadilhas

- Variável inexistente em `<%= %>` gera erro de render; usar `locals.x` quando o dado é opcional.
- Não usar `<%- %>` com entrada do usuário (XSS).
- Todo `res.render` das páginas deve passar `title` (o `head.ejs` usa `typeof` como proteção).
