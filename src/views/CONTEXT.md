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
| `partials/head.ejs` | `<!doctype>`, `data-theme`, meta description/viewport, theme-color por tema, manifest, favicon, apple-touch-icon, título, CSS, `<body>` com `has-nav` e skip link |
| `partials/nav.ejs` | Topbar com marca; no mobile, menu hambúrguer (links + tema + Sair) e, no desktop, links inline + Sair |
| `partials/flash.ejs` | Mensagens de sucesso/erro da sessão |
| `partials/theme-switcher.ejs` | Formulário Auto/Claro/Escuro reutilizado no menu (mobile) e no rodapé (desktop) |
| `partials/footer.ejs` | Rodapé, seletor de tema (desktop) e script `/js/app.js` |
| `partials/item-fields.ejs` | Campos reutilizáveis de item: nome, categoria, prioridade, quantidade + unidade e observação |
| `partials/item-card.ejs` | Item na lista: nome, prioridade, quantidade, autor, observação, preços, editar e remover |
| `partials/price-sparkline.ejs` | Sparkline SVG do preço unitário (sem JavaScript): linha, pontos pagos/vistos, `role="img"` e legenda |
| `partials/purchase-item.ejs` | Item do checklist: situação em segmented control, quantidade, preço, observação em `<details>` e salvar |
| `auth/login.ejs` | Formulário de login (e-mail + senha) |
| `auth/registro.ejs` | Formulário de registro (nome, e-mail, senha, confirmação) |
| `family/index.ejs` | Nome editável, código de convite, rotação e lista de membros |
| `family/entrar.ejs` | Entrar em outra família por código, com aviso e confirmação de descarte |
| `items/index.ejs` | Lista pendente agrupada por categoria, bloco “Adicionar item” em tile, filtros estilizados e estado vazio |
| `items/form.ejs` | Edição de item |
| `items/prices.ejs` | Histórico de preço do item: resumo pago/visto, sparkline, registros e uma ação primária (reativar) + link de volta |
| `categories/index.ejs` | Categorias com criação inline (aberta quando não há categorias), renomear e remover |
| `purchases/start.ejs` | Início da compra; sem itens pendentes mostra aviso e ação para adicionar |
| `purchases/show.ejs` | Checklist agrupado, resumo (comprados/não comprados/sem marcação, total) e finalizar/cancelar |
| `history/index.ejs` | Lista de compras finalizadas: loja, data, autor, contagens, total gasto e link para o detalhe |
| `history/show.ejs` | Detalhe somente leitura: resumo, itens por categoria, situação, quantidade, preço, quem marcou e observações |
| `errors/403.ejs` | Acesso negado com mensagem específica (ex.: CSRF) e atalho para novo login |
| `errors/404.ejs` | Página não encontrada: caminho (rota inexistente) ou mensagem do recurso |
| `errors/409.ejs` | Conflito com o estado atual, com mensagem do service |
| `errors/429.ejs` | Muitas tentativas, com link para o login |
| `errors/500.ejs` | Erro interno, com detalhe apenas fora de produção |

Planejados (M4+): nenhum arquivo novo previsto.

## Convenções

- Escapar sempre com `<%= %>` para dados do usuário; `<%- %>` só para includes.
- Nenhuma consulta ao banco ou regra de negócio dentro da view.
- Todo POST inclui `<input type="hidden" name="_csrf" value="<%= csrfToken %>">`.
- Dados opcionais acessados via `locals.x` para não quebrar o render.
- O CSP do `helmet` permite `'self'` para scripts; não usar script inline.
- O formulário inline de item usa `<details>`; em erro de validação a rota reabre com `openForm`, e sem itens ele já abre por padrão.
- Toda página usa `<main class="container" id="conteudo">` para o skip link funcionar.
- O seletor de tema no rodapé (desktop) e no menu (mobile) usa o partial `theme-switcher.ejs`; a preferência é de sessão e `auto` segue o sistema.
- O menu mobile é um `<details class="menu">`; `app.js` fecha ao clicar fora/Esc e ajusta o `aria-label`. Sem JS, continua funcionando.
- Em erro de validação, o primeiro campo inválido recebe `autofocus` (formulários de item, categoria, compra, login e registro).
- Botões repetidos (Editar/Remover/Preços/Salvar) levam `aria-label` com o nome do item ou categoria.
- `item-fields.ejs` recebe `values`, `categories`, `units`, `priorities` e `errors`; não busca dados sozinho.
- A confirmação de remoção vem do atributo `data-confirm` (ver `public/js/app.js`).
- No checklist, `purchase-item.ejs` recebe `item`, `purchaseId` e `checklistError`; o erro só se aplica ao item com o mesmo `itemId`.
- `purchases/show.ejs` usa `groups` já montados pelo service; a view não agrupa nem calcula total.

## Depende de / é usado por

- Depende de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- Usado por `routes/` e `middleware/error.js`, via `res.render`.

## Armadilhas

- Variável inexistente em `<%= %>` gera erro de render.
- Não usar `<%- %>` com entrada do usuário (XSS).
- Toda página passa `title` para o `head.ejs`.
- Em `categories/index.ejs`, cada linha tem um form de renomear e outro de remover; não aninhar forms.
- O `nav.ejs` usa `csrfToken`: o middleware CSRF precisa definir o token antes de responder 403 (ver `middleware/CONTEXT.md`).
