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
| `partials/nav.ejs` | Topbar com marca, links Lista/Categorias/Família e botão Sair (quando logado) |
| `partials/flash.ejs` | Mensagens de sucesso/erro da sessão |
| `partials/footer.ejs` | Rodapé, script `/js/app.js` e fechamento de `<body>`/`<html>` |
| `partials/item-fields.ejs` | Campos reutilizáveis de item: nome, categoria, prioridade, quantidade + unidade e observação |
| `partials/item-card.ejs` | Item na lista: nome, prioridade, quantidade, autor, observação, editar e remover |
| `auth/login.ejs` | Formulário de login (e-mail + senha) |
| `auth/registro.ejs` | Formulário de registro (nome, e-mail, senha, confirmação) |
| `family/index.ejs` | Nome editável, código de convite, rotação e lista de membros |
| `family/entrar.ejs` | Entrar em outra família por código, com aviso e confirmação de descarte |
| `items/index.ejs` | Lista pendente agrupada por categoria, formulário inline, filtros e estado vazio |
| `items/form.ejs` | Edição de item |
| `categories/index.ejs` | Criar, renomear e remover categorias (mostra contagem de itens) |
| `errors/403.ejs` | CSRF inválido / acesso negado |
| `errors/404.ejs` | Rota inexistente |
| `errors/429.ejs` | Rate-limit de login/registro |
| `errors/500.ejs` | Erro interno |

Planejados (M3+): `purchases/*`, `history/*`.

## Convenções

- Escapar sempre com `<%= %>` para dados do usuário; `<%- %>` só para includes.
- Nenhuma consulta ao banco ou regra de negócio dentro da view.
- Todo POST inclui `<input type="hidden" name="_csrf" value="<%= csrfToken %>">`.
- Dados opcionais acessados via `locals.x` para não quebrar o render.
- O CSP do `helmet` permite `'self'` para scripts; não usar script inline.
- O formulário inline de item usa `<details>`; em erro de validação a rota reabre com `openForm`.
- `item-fields.ejs` recebe `values`, `categories`, `units`, `priorities` e `errors`; não busca dados sozinho.
- A confirmação de remoção vem do atributo `data-confirm` (ver `public/js/app.js`).

## Depende de / é usado por

- Depende de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- Usado por `routes/` e `middleware/error.js`, via `res.render`.

## Armadilhas

- Variável inexistente em `<%= %>` gera erro de render.
- Não usar `<%- %>` com entrada do usuário (XSS).
- Toda página passa `title` para o `head.ejs`.
- Em `categories/index.ejs`, cada linha tem um form de renomear e outro de remover; não aninhar forms.
- O `nav.ejs` usa `csrfToken`: o middleware CSRF precisa definir o token antes de responder 403 (ver `middleware/CONTEXT.md`).
