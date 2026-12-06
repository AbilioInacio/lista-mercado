# CONTEXT — src/views/

## Objetivo

Templates EJS renderizados no servidor. Só apresentação: recebem dados prontos das rotas e montam HTML. Mobile-first, PT-BR.

## Composição

Não há biblioteca de layout. Cada página segue:

```ejs
<%- include('../partials/head', { title: '...' }) %>
<%- include('../partials/nav') %>
<main class="container">
  <%- include('../partials/flash') %>
  ...
</main>
<%- include('../partials/footer') %>
```

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `partials/head.ejs` | `<!doctype>`, meta viewport, título, CSS e abertura do `<body>` |
| `partials/nav.ejs` | Topbar com marca, link da família e botão Sair (quando logado) |
| `partials/flash.ejs` | Mensagens de sucesso/erro da sessão |
| `partials/footer.ejs` | Rodapé e fechamento de `<body>`/`<html>` |
| `auth/login.ejs` | Formulário de login (e-mail + senha) |
| `auth/registro.ejs` | Formulário de registro (nome, e-mail, senha, confirmação) |
| `family/index.ejs` | Nome editável, código de convite, rotação e lista de membros |
| `family/entrar.ejs` | Entrar em outra família por código, com aviso e confirmação de descarte |
| `errors/403.ejs` | CSRF inválido / acesso negado |
| `errors/404.ejs` | Rota inexistente |
| `errors/429.ejs` | Rate-limit de login/registro |
| `errors/500.ejs` | Erro interno |

Planejados (M2+): `partials/item-card.ejs`, `items/*`, `purchases/*`, `history/*`, `categories/*`.

## Convenções

- Escapar sempre com `<%= %>` para dados do usuário; `<%- %>` só para includes.
- Nenhuma consulta ao banco ou regra de negócio dentro da view.
- Todo POST inclui `<input type="hidden" name="_csrf" value="<%= csrfToken %>">`.
- Dados opcionais acessados via `locals.x` para não quebrar o render.
- O CSP do `helmet` permite `'self'` para scripts; não usar script inline.

## Depende de / é usado por

- Depende de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- Usado por `routes/` e `middleware/error.js`, via `res.render`.

## Armadilhas

- Variável inexistente em `<%= %>` gera erro de render.
- Não usar `<%- %>` com entrada do usuário (XSS).
- Toda página passa `title` para o `head.ejs`.
