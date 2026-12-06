# CONTEXT — src/views/

## Objetivo

Templates EJS renderizados no servidor. Só apresentação: recebem dados prontos das rotas e montam HTML. Mobile-first, PT-BR. Cada subpasta (`auth/`, `items/`, `purchases/`, `partials/`, ...) tem o próprio `CONTEXT.md`; este arquivo mantém a visão da camada.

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
| `partials/item-fields.ejs` | Campos reutilizáveis: produto com `<datalist>`, marca, embalagem, categoria, prioridade, quantidade + unidade, observação e preço visto opcional |
| `partials/item-card.ejs` | Item na lista: produto, marca, embalagem, prioridade, autor, observação, preços, editar e remover |
| `partials/price-sparkline.ejs` | Sparkline SVG do preço unitário (sem JavaScript): linha, pontos pagos/vistos, `role="img"` e legenda |
| `partials/purchase-item.ejs` | Item do checklist antigo: situação em segmented control, quantidade, preço, observação em `<details>` e salvar |
| `partials/cart-item.ejs` | Item compacto do carrinho: `<details>/<summary>` com produto, marca, embalagem, selo de situação, chips de quantidade/preço, botão ✓ e chevron; ao abrir, situação, quantidade com setinhas, unidade, preço unitário, total, último preço, observação e links |
| `auth/login.ejs` | Formulário de login (e-mail + senha) |
| `auth/registro.ejs` | Formulário de registro (nome, e-mail, senha, confirmação) |
| `family/index.ejs` | Nome editável, código de convite, rotação e lista de membros |
| `family/entrar.ejs` | Entrar em outra família por código, com aviso e confirmação de descarte |
| `items/index.ejs` | Lista pendente agrupada por categoria, bloco “Adicionar item” com produto/marca/embalagem e preço opcional, filtros estilizados e estado vazio |
| `items/form.ejs` | Edição de item/produto, marca e embalagem (sem preço) |
| `items/prices.ejs` | Histórico unificado: resumo pago/visto, melhor loja, formulário de registro manual, “Comparar marcas e mercados” com filtros/tabela por base, sparkline, registros e ações (reativar/comparar) |
| `comparison/index.ejs` | Calculadora A × B: duas fichas com preço, medida por unidade, unidade e quantos; resultado em `aria-live`, selo “Mais barato” e `<noscript>`; contexto do item e melhor loja opcionais |
| `categories/index.ejs` | Categorias com criação inline (aberta quando não há categorias), renomear e remover |
| `purchases/start.ejs` | Início do carrinho (“Meu carrinho”): loja opcional com padrão “Mercado”; sem itens pendentes mostra aviso e ação para adicionar |
| `purchases/cart.ejs` | Modo mercado: loja editável, bloco “Adicionar produto” (mesmo partial da lista), filtros retráteis, lista compacta, salvar/finalizar em lote, cancelar, rodapé fixo com total previsto e diálogo de saída |
| `purchases/show.ejs` | Checklist antigo (M3), mantido para referência; não é mais renderizado pelas rotas |
| `history/index.ejs` | Lista de compras finalizadas: loja, data, autor, contagens, total gasto e link para o detalhe |
| `history/show.ejs` | Detalhe somente leitura: resumo, itens por categoria, marca/embalagem, situação, quantidade, total da linha, preço unitário, quem marcou e observações |
| `errors/403.ejs` | Acesso negado com mensagem específica (ex.: CSRF) e atalho para novo login |
| `errors/404.ejs` | Página não encontrada: caminho (rota inexistente) ou mensagem do recurso |
| `errors/409.ejs` | Conflito com o estado atual, com mensagem do service |
| `errors/429.ejs` | Muitas tentativas, com link para o login |
| `errors/500.ejs` | Erro interno, com detalhe apenas fora de produção |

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
- No checklist antigo, `purchase-item.ejs` recebe `item`, `purchaseId` e `checklistError`; o erro só se aplica ao item com o mesmo `itemId`.
- `purchases/cart.ejs` recebe `groups`, `summary`, `filters`, `filterQuery`, `itemErrors`, `itemOverrides`, `storeErrors`, `addItemErrors` e `addItemValues`; a view não agrupa nem calcula total.
- Os filtros do carrinho ficam em `<details class="cart-filters">`, abertos só quando há filtro ativo (`filters.active`).
- `cart-item.ejs` usa nomes de campo com o `itemId` no final (`bought_<id>`, `quantity_<id>`, `unit_<id>`, `unitPrice_<id>`, `note_<id>`), permitindo salvar o lote inteiro mesmo com `<details>` fechados.
- O botão ✓ usa `formaction` para `/carrinho/:id/pegar/:itemId`; o form do novo produto reutiliza `partials/item-fields.ejs` com `openForm` em caso de erro.
- O diálogo `#cart-leave-dialog` é nativo (`<dialog>`), com botões `data-leave-save`, `data-leave-discard` e `data-leave-cancel`; o JS preenche `[data-cart-next]` antes de salvar.
- O rodapé do carrinho é fixo no mobile (com `padding-bottom` no container) e estático no desktop.
- `items.name` é o produto (nome-base); `brand` e a embalagem são exibidos como metadados (`Italac · 2 × 800 g`), nunca concatenados no nome.
- A comparação do produto é renderizada por seção de base (massa/volume/comprimento/contagem), com tabela `scope` e selo textual “Melhor”; o wrapper rola no mobile.
- `comparison/index.ejs` recebe `offerA`, `offerB`, `units`, `item`, `summary` e `storePrices`; não há `<form>` nem POST.
- As duas fichas usam `data-offer="A|B"` e os campos `data-offer-price/measure/unit/count`; `calculator.js` preenche `[data-offer-total]`, `[data-offer-result]` e o bloco `[data-calculator-result]`, além de alternar `.is-cheapest` e o selo textual.
- O resultado é um bloco `aria-live="polite"` (sem tabela) e o `<noscript>` avisa que o cálculo precisa de JavaScript.

## Depende de / é usado por

- Depende de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- Usado por `routes/` e `middleware/error.js`, via `res.render`.

## Armadilhas

- Variável inexistente em `<%= %>` gera erro de render.
- Não usar `<%- %>` com entrada do usuário (XSS).
- Toda página passa `title` para o `head.ejs`.
- Em `categories/index.ejs`, cada linha tem um form de renomear e outro de remover; não aninhar forms.
- O `nav.ejs` usa `csrfToken`: o middleware CSRF precisa definir o token antes de responder 403 (ver `middleware/CONTEXT.md`).
