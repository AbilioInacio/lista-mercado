# HISTORY — histórico de alterações

> Registro **append-only**. A entrada mais recente fica no topo.
> Nunca reescreva entradas antigas; correções entram como uma nova entrada.
>
> Documentos relacionados: [HANDOFF.md](../HANDOFF.md) (estado atual), [TAREFAS.md](../TAREFAS.md) (índice) e [status.md](status.md) (tarefa em andamento).

## Modelo de entrada

```md
## AAAA-MM-DD — ID — Título

- **Tipo:** feat | fix | docs | refactor | test | chore
- **O que mudou:**
- **Por quê:**
- **Arquivos principais:**
- **Validação:**
- **Problemas e solução:**
- **Commit:**
```

---

## 2026-12-09 — GOV-1 — Commits passam a exigir autorização

- **Tipo:** docs
- **O que mudou:**
  - `AGENTS.md` (seção 9) passou a exigir **autorização explícita do usuário antes de qualquer commit**;
  - ao concluir um bloco, o agente deve **propor** o commit, mostrar `git status`, `git diff --staged` e a mensagem, e aguardar o “sim”;
  - `HANDOFF.md` registra a decisão na tabela de decisões.
- **Por quê:** solicitação do usuário em 2026-12-09 para que nenhum commit seja criado sem autorização.
- **Arquivos principais:** `AGENTS.md`, `HANDOFF.md`, `.devSpecs/history.md`.
- **Validação:** regra revisada no texto; nenhum código de aplicação alterado.
- **Problemas e solução:** nenhum.
- **Commit:** `docs: exige autorização antes de commits` (a criar somente após autorização)

---

## 2026-12-09 — M14–M17 — Planejamento do redesign e melhorias de UX

- **Tipo:** docs
- **O que mudou:**
  - criados os arquivos `M14-design-system-e-navegacao.md`, `M15-lista-e-carrinho.md`, `M16-precos-comparacao-historico.md` e `M17-conta-estados-e-validacao.md` em `.devSpecs/tasks/`;
  - `status.md` passou a apontar a M14 como tarefa atual (0/5, começando pela auditoria);
  - `TAREFAS.md` ganhou as fases M14–M17, as subtarefas e a linha no histórico;
  - `HANDOFF.md` e `.devSpecs/CONTEXT.md` atualizados com o novo roadmap.
- **Por quê:** após inspeção do app com a conta demo (lista, carrinho, histórico e preços nos temas claro e escuro), foi aprovado um plano de redesign e melhorias de UX em quatro fases, sem mudar schema, rotas ou regras de negócio.
- **Arquivos principais:** `.devSpecs/tasks/M14-design-system-e-navegacao.md`, `.devSpecs/tasks/M15-lista-e-carrinho.md`, `.devSpecs/tasks/M16-precos-comparacao-historico.md`, `.devSpecs/tasks/M17-conta-estados-e-validacao.md`, `.devSpecs/status.md`, `.devSpecs/CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`.
- **Validação:** arquivos criados e linkados; links relativos revisados; nenhum código de aplicação alterado; `npm test` não executado nesta etapa por não haver mudança de código.
- **Problemas e solução:** nenhum. As decisões visuais e de navegação registradas são propostas e podem ser confirmadas ou ajustadas na M14-1.
- **Commit:** `docs: planeja redesign e melhorias de UX (M14–M17)`

---

## 2026-12-08 — INFRA-2 — Pasta renomeada para `lista-mercado` e correção da varredura

- **Tipo:** chore
- **O que mudou:**
  - a pasta do repositório no disco passou a `C:\Users\abili\Desktop\lista-mercado` e a sessão foi movida para o novo caminho;
  - containers recriados para o bind mount apontar para o novo caminho (o volume `lista-mercado_pgdata` não mudou);
  - volume anônimo antigo de `node_modules` podado (4,5 MB);
  - corrigido o `INFRA-2-vestigios-do-nome.md`, que ainda citava o prefixo antigo no título/objetivo e escapava da varredura por estar fora do índice naquele momento (a varredura passou a usar `git grep --untracked`).
- **Por quê:** fechar o objetivo da INFRA-2: não deixar o nome antigo nem nos objetos Docker, nem na documentação, nem no caminho da pasta.
- **Arquivos principais:** `HANDOFF.md`, `.devSpecs/tasks/INFRA-2-vestigios-do-nome.md`, `.devSpecs/history.md`.
- **Validação:**
  - bind mount de `lista-mercado` aponta para `C:\Users\abili\Desktop\lista-mercado`;
  - `/health` 200 (`db: ok`) e `/login` 200; contagens idênticas (5 famílias, 6 usuários, 15 itens, 5 compras, 21 `purchase_items`);
  - `docker volume prune` liberou 4,5 MB; `docker volume ls -f dangling=true` vazio;
  - varredura `git grep --untracked -i` pelo prefixo antigo sem resultados.
- **Problemas e solução:** a renomeação da pasta falhou duas vezes com "arquivo em uso" (VS Code e o próprio terminal aberto no diretório); resolvida pelo usuário fechando os processos e renomeando; o Docker Desktop também foi reiniciado e os containers recriados. A varredura anterior não pegou o arquivo da INFRA-2 porque ele ainda não estava versionado — corrigido.
- **Commit:** `docs: registra rename da pasta e corrige varredura (INFRA-2)`

## 2026-12-08 — INFRA-2 — Projeto, imagem, rede e volume com prefixo `lista-mercado`

- **Tipo:** chore
- **O que mudou:**
  - `docker-compose.yml` ganhou `name: lista-mercado` no topo e `volumes.pgdata.name: lista-mercado_pgdata`;
  - projeto, imagem, rede e volume passaram a `lista-mercado` / `lista-mercado-app` / `lista-mercado_default` / `lista-mercado_pgdata`;
  - volume do banco migrado por cópia (`docker volume create` + `cp -a` com os containers parados) e recriado pelo Compose com labels (`docker compose create`) para não gerar aviso de volume externo;
  - removidos após validação: volume, imagem, rede e volume anônimo do projeto antigo;
  - menções ao prefixo antigo reescritas em `CONTEXT.md`, `HANDOFF.md`, `INFRA-1-nome-dos-containers.md` e na entrada INFRA-1 do `history.md`.
- **Por quê:** o prefixo vinha do nome da pasta e aparecia em todo objeto Docker e na documentação; quem retomar o projeto não deve encontrar vestígio do nome antigo.
- **Arquivos principais:** `docker-compose.yml`, `CONTEXT.md`, `HANDOFF.md`, `TAREFAS.md`, `.devSpecs/status.md`, `.devSpecs/history.md`, `.devSpecs/tasks/INFRA-1-nome-dos-containers.md`, `.devSpecs/tasks/INFRA-2-vestigios-do-nome.md`, `.devSpecs/tasks/CONTEXT.md`.
- **Validação:**
  - `docker compose ps` → containers `lista-mercado`/`lista-mercado-db`, imagem `lista-mercado-app`, rede `lista-mercado_default`;
  - contagens no volume novo: 5 famílias, 6 usuários, 15 itens, 5 compras, 21 `purchase_items`; `/health` 200 e `/login` 200;
  - `npm test`: 43/43;
  - varredura `git grep -i` pelo prefixo antigo sem resultados no conteúdo atual; nenhum objeto Docker com o nome antigo; `docker system df` com 0 B de volume recuperável;
  - `docker compose up` sem aviso de volume externo.
- **Problemas e solução:** o primeiro `up` avisou que `lista-mercado_pgdata` existia fora do Compose; resolvido recriando o volume via `docker compose create` (com labels) e copiando os dados com o banco parado — sem aviso e sem perder nada. A cópia só foi possível porque o volume antigo foi mantido intacto até a validação final.
- **Commit:** `chore: unifica nomes em lista-mercado e remove vestígios (INFRA-2)`

## 2026-12-08 — INFRA-1 — Containers renomeados para `lista-mercado`

- **Tipo:** chore
- **O que mudou:**
  - `docker-compose.yml` ganhou `container_name: lista-mercado` no serviço `app` e `container_name: lista-mercado-db` no serviço `db`;
  - containers recriados: `lista-mercado` (app, 3001→3000) e `lista-mercado-db` (Postgres 16, 5434→5432);
  - projeto Compose, imagem, rede e volume mantidos de propósito nesta etapa (o rename completo ficou para a INFRA-2);
  - limpeza restrita ao projeto: volume anônimo órfão e cache de build; nenhum recurso de outros projetos da máquina foi tocado.
- **Por quê:** o nome derivado da pasta do projeto não era previsível; `container_name` dá nomes estáveis sem arriscar o banco (renomear o projeto criaria um volume novo e vazio).
- **Arquivos principais:** `docker-compose.yml`, `CONTEXT.md`, `HANDOFF.md`, `TAREFAS.md`, `.devSpecs/status.md`, `.devSpecs/history.md`, `.devSpecs/tasks/INFRA-1-nome-dos-containers.md`, `.devSpecs/tasks/CONTEXT.md`.
- **Validação:**
  - `docker compose ps` → `lista-mercado` e `lista-mercado-db` (healthy);
  - `GET /health` 200 com `{"status":"ok","db":"ok"}` e `GET /login` 200;
  - dados preservados no volume do banco: 5 famílias, 6 usuários, 15 itens, 5 compras e 21 `purchase_items` antes e depois;
  - `docker volume prune` liberou 4,26 MB e `docker builder prune` 46,62 MB; `docker volume ls -f dangling=true` ficou vazio;
  - `npm test` no container renomeado: 43/43.
- **Problemas e solução:** `docker compose down` fica desnecessário para o rename — o `up -d` recria os containers com o nome novo e herda o volume anônimo de `node_modules` (nada de lixo novo). O risco de banco vazio ao usar `name:` no Compose foi evitado mantendo a opção de `container_name`.
- **Commit:** `chore: renomeia containers para lista-mercado (INFRA-1)`

## 2026-12-06 — M13 — Comparação do produto por marca, mercado e embalagem

- **Tipo:** feat
- **O que mudou:**
  - `reports.repo.listProductVariants` junta `item_price_history` + `items`, filtra por família/produto (nome-base), marca, mercado, tipo e período, com `LIMIT 200`;
  - `reports.repo.listProductBrands` alimenta o filtro de marca;
  - `price.model.fromVariantRow`, `sortVariants` e `groupVariantsByBase` (seções massa/volume/comprimento/contagem, melhor oferta por base, empate pela data);
  - `price.service.getItemPrices` aceita filtros opcionais, normaliza parâmetros e devolve `variantSections`, `variantBrands`, `variantCount` e `hasMultipleBases`;
  - `GET /itens/:id/precos` repassa `marca`, `mercado`, `tipo`, `periodo` e `ordem`;
  - seção “Comparar marcas e mercados” com filtros, tabela acessível, destaque textual “Melhor”, aviso de bases diferentes e estados vazios;
  - CSS da tabela comparativa com rolagem horizontal no mobile.
- **Por quê:** transformar o histórico do item na visão de decisão do produto, comparando variantes por marca, mercado, embalagem e base sem cruzar unidades incompatíveis.
- **Arquivos principais:** `src/repositories/reports.repo.js`, `src/models/{price,constants}.js`, `src/services/price.service.js`, `src/routes/items.routes.js`, `src/views/items/prices.ejs`, `src/public/css/app.css`, `tests/`.
- **Validação:** `npm test` **43/43**; consulta real do demo (2 variantes de “Leite”, volume, melhor R$4,90/L); produto temporário de duas bases mostrou massa/volume, aviso de não comparabilidade, marcas A/B e filtro por marca/tipo; filtros inválidos ignorados; item de outra família → 404; contadores restaurados (13 itens, 5 mercados, 0 observações, 5 compras, 21 linhas). Sem navegador redimensionável, 320 px/teclado foram validados por CSS/estrutura.
- **Problemas e solução:** `SELECT DISTINCT i.brand ... ORDER BY lower(i.brand)` falhou no Postgres; trocado por `GROUP BY i.brand ORDER BY lower(i.brand)`. A chamada do `/comparar` continua sem variantes; a página de preços passa os filtros como terceiro argumento.
- **Commit:** `feat: comparação do produto por marca e mercado (M13)`

---

## 2026-12-06 — M12 — Preços vistos, mercados, marca e embalagem

- **Tipo:** feat
- **O que mudou:**
  - migration `006_prices_stores.sql`: `stores` por família (único por caixa/espaço), `purchases.store_id`, `items.product_name/brand/is_package/package_quantity/package_unit`, snapshot da embalagem em `purchase_items`, `price_observations` e view `item_price_history`;
  - modelos de produto/marca/embalagem, mercado e observação de preço; normalização por conteúdo em `price.model` com `UNIT_GROUPS`;
  - repositórios de mercados (`findOrCreate`), observações, itens com os campos novos, compra com `store_id`, snapshot no lote/novo item, histórico unificado e sugestões por `product_name`;
  - services/rotas: item com preço visto atômico, `price.registerObservation`, mercado reutilizado em compras, `GET /itens/sugestoes`, `POST /itens/:id/precos` e re-render de erros;
  - views: produto com `<datalist>`, marca, embalagem (`2 × 800 g`), bloco de preço visto, formulário de registro, origem/embalagem no histórico, marca/embalagem na lista/carrinho/histórico e normalizado por kg/L/m/un;
  - JS progressivo: autocomplete com debounce, preenchimento de marca/embalagem/último preço e revelação de embalagem/mercado; datalist como fallback;
  - `/comparar` aceita `count` e o link do carrinho usa conteúdo + quantidade de embalagens.
- **Por quê:** registrar preço sem abrir compra, reutilizar mercados e separar produto, marca e embalagem para comparar o custo real por kg/L/m/un.
- **Arquivos principais:** `src/db/migrations/006_prices_stores.sql`, `src/models/{item,store,price-observation,price}.model.js`, `src/models/constants.js`, `src/repositories/{items,purchases,purchase-items,reports,stores,price-observations}.repo.js`, `src/services/{item,purchase,price}.service.js`, `src/routes/{items,purchases,comparison}.routes.js`, `src/views/{items,partials,purchases,history,comparison}`, `src/public/{css/app.css,js/app.js}`, `tests/`.
- **Validação:** `npm test` **41/41**; migration com 5 mercados/13 itens/15 linhas de histórico; HTTP: item “Leite integral”/Italac/2×800 g, preço visto R$4,99 e pago R$5,49 no mesmo mercado, normalizado R$8,11/kg, sugestões JSON, link de comparação com `quantity=800&unit=g&count=2`; preço sem mercado → 400 sem criar item; preço inválido → 400 sem observação; item de outra família → 404; contadores restaurados (13 itens, 5 mercados, 0 observações, 5 compras, 21 linhas). Sem navegador redimensionável, 320 px/teclado/destaque visual foram validados por CSS/estrutura.
- **Problemas e solução:** o plano pedia mercado sem duplicar “caixa/acento”, mas o índice sem `unaccent` só resolve caixa/espaço; decisão registrada: acentos permanecem distintos, sem extensão nova. O campo `items.name` passou a ser o próprio produto (nome-base); marca e embalagem ficam em campos separados, conforme alinhamento. `product_name` ficou nullable na 006 para não quebrar inserts antigos; o backfill e os services preenchem.
- **Commit:** `feat: preços vistos, mercados, marca e embalagem (M12)`

---

## 2026-12-06 — M11 — Calculadora simples de comparação (A × B)

- **Tipo:** feat
- **O que mudou:**
  - `m` e `cm` entraram em `UNITS`/`UNIT_VALUES` (cadastro de itens, carrinho e calculadora);
  - migration `005_length_units.sql` recriou `purchase_items_unit_check` com `m`/`cm`;
  - novo `src/public/js/calculator.js` (módulo puro + DOM progressivo): parse pt-BR, normalização por kg/L/m/un, diferença, economia no mesmo tamanho, empate, base mista e destaque ao vivo;
  - `/comparar` virou GET-only: rota monta `offerA`/`offerB`, histórico via `price.service` e prefill por `?item=`/carrinho;
  - removidos `comparison.model.js`, `comparison.service.js`, o `POST /comparar`, o bloco antigo de linhas em `app.js` e os testes de backend do comparador;
  - view reescrita com duas fichas, resultado em `aria-live`, selo “Mais barato” e `<noscript>`; CSS novo e `?v=` atualizado.
- **Por quê:** permitir comparar duas ofertas em segundos no mercado, com cálculo local, sem servidor, sem persistência e sem a tabela de seis linhas do M9.
- **Arquivos principais:** `src/models/constants.js`, `src/db/migrations/005_length_units.sql`, `src/public/js/calculator.js`, `src/routes/comparison.routes.js`, `src/views/comparison/index.ejs`, `src/public/css/app.css`, `src/public/js/app.js`, `tests/calculator.test.js`, `tests/models.test.js`, `tests/services.test.js`.
- **Validação:** `npm test` **34/34** (9 da calculadora + modelos + integração); migration aplicada e `CHECK` conferido; insert de `m`/`cm` em `purchase_items` validado em transação com rollback; HTTP: `GET /comparar` 200, prefill com `price=9,90&quantity=30&unit=m`, histórico do item, `POST /comparar` 404, item de outra família/inválido/inexistente 404, `calculator.js` e CSS 200; `npm test` sem sobras de `@teste.local`.
- **Problemas e solução:** o plano dizia “sem migration”, mas a compra copia `items.unit` para `purchase_items`, cuja constraint da 004 não aceitava comprimento; a migration 005 foi autorizada e o M12 passou a começar na 006. A página sem JS não calcula; o `<noscript>` deixa a limitação explícita.
- **Commit:** `feat: calculadora simples de comparação (M11)`

---

## 2026-12-06 — DOC-4 — CONTEXT.md em todas as pastas e perguntas obrigatórias

- **Tipo:** docs
- **O que mudou:**
  - criados 18 `CONTEXT.md` nas pastas que não tinham: `.devSpecs/`, `.devSpecs/tasks/`, `docs/m6/`, `skills/frontend-mobile-first/` (+ `references/`), `src/db/migrations/`, `src/public/{css,js,img}/` e as 9 subpastas de `src/views/`;
  - `AGENTS.md`: `CONTEXT.md` obrigatório em **toda** pasta versionada, criação quando faltar (§3.1), granularidade explícita (§3.8), pergunta final após alinhamento (§1.4) e autorização antes de iniciar plano/código (§1.2);
  - `CONTEXT.md` da raiz, `TAREFAS.md`, `HANDOFF.md`, `status.md` e `CONTEXT.md` das pastas-mãe alinhados (apontam para os filhos).
- **Por quê:** eliminar pastas sem contexto e tornar obrigatório confirmar o alinhamento e a autorização de início, evitando alterações por suposição.
- **Arquivos principais:** `AGENTS.md`, `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `.devSpecs/*`, `docs/m6/CONTEXT.md`, `skills/**/CONTEXT.md`, `src/db/migrations/CONTEXT.md`, `src/public/**/CONTEXT.md`, `src/views/**/CONTEXT.md`.
- **Validação:** inventário por `Get-ChildItem` sem pastas versionadas faltando (restam só `.git/` e `node_modules/`); links e Markdown revisados; nenhum código de aplicação alterado.
- **Problemas e solução:** a regra antiga dizia "cada pasta", mas a prática excluía subpastas; a granularidade foi escrita e as 18 pastas receberam arquivo. As perguntas de alinhamento e de início eram implícitas; viraram §1.2 e §1.4 do `AGENTS.md`.
- **Commit:** `docs: CONTEXT.md em todas as pastas e perguntas de alinhamento (DOC-4)`

## 2026-12-06 — M10 — Carrinho rápido e compacto

- **Tipo:** feat
- **O que mudou:**
  - migration `004_cart_units.sql`: `purchase_items.unit` com backfill de `items.unit` e check das unidades válidas;
  - cardápio de modelos: `validateCartEntry` aceita/valida unidade, `validateQuickItem` (só nome) e `safeNextPath` para redirect interno;
  - repositório: `updateBatch` grava `unit`, `syncPending` copia a unidade e novo `addItem` insere/atualiza a linha do carrinho;
  - serviço/rotas: `addItemToCart` (form completo e `atalho=1`), `markItemBought` (✓) e `POST /carrinho/:id/itens` / `POST /carrinho/:id/pegar/:itemId`;
  - views: filtros em `<details>` (abrem quando ativos), bloco “Adicionar produto” com o partial da lista, linha compacta com chips, botão ✓, setinhas e select de unidade;
  - JS: stepper por unidade, chips que abrem/focam, ✓ sem fechar o item e guarda de saída (`<dialog>` + `beforeunload`);
  - CSS do carrinho compacto, chips, stepper, filtros e diálogo; `?v=` dos estáticos atualizado.
- **Por quê:** operar o carrinho no mercado com menos toques, sem perder informação, e permitir criar produto sem sair da tela.
- **Arquivos principais:** `src/db/migrations/004_cart_units.sql`, `src/models/purchase.model.js`, `src/models/item.model.js`, `src/repositories/purchase-items.repo.js`, `src/services/purchase.service.js`, `src/routes/purchases.routes.js`, `src/views/purchases/cart.ejs`, `src/views/partials/cart-item.ejs`, `src/public/css/app.css`, `src/public/js/app.js`, `tests/`.
- **Validação:** migration com 21 linhas (21 iguais, 0 divergentes); `npm test` **29/29**; “Só adicionar” 302 e item na lista e no carrinho; navegador sem erros de console; setinha 12→13, chip abre/foca, diálogo de saída e cancelamento sem gravar.
- **Problemas e solução:** o painel do item não pode aninhar outro form, então o bloco “Adicionar produto” ficou fora do form em lote. O ✓ precisava de `formaction` e `stopPropagation` para não abrir/fechar o `<details>` ao enviar. A largura do diálogo usava `--space-5`, token inexistente; trocado por `--space-4`.
- **Commit:** `feat: carrinho rápido e compacto (M10)`

---

## 2026-12-06 — M9 — Comparação de embalagens e mercados

- **Tipo:** feat
- **O que mudou:**
  - `comparison.model.js` com grupos massa/volume/contagem, normalização para R$/kg, R$/L e R$/un, rendimento/custo de uso, melhor oferta, posição e diferença percentual;
  - `comparison.service.js` para montar ofertas e pré-preencher por item/histórico ou pelos parâmetros do carrinho;
  - `reports.repo.listBestPricesByStore` e extensão do `price.service` com melhor loja e lista de mercados;
  - rotas `GET/POST /comparar` e `views/comparison/index.ejs` com até seis linhas, resultado em tabela acessível e erros preservando valores;
  - integração no carrinho (link “Comparar” com nome/quantidade/preço atual e sugestão de último/menor pago) e na página de preços (“Comparar mercados” e “Comparar embalagens”);
  - CSS do comparador e JS progressivo para revelar/remover linhas.
- **Por quê:** ajudar a família a escolher entre embalagens, marcas e mercados pelo custo normalizado e pelo rendimento, sem persistir ofertas.
- **Arquivos principais:** `src/models/comparison.model.js`, `src/services/comparison.service.js`, `src/services/price.service.js`, `src/repositories/reports.repo.js`, `src/routes/comparison.routes.js`, `src/views/comparison/index.ejs`, `src/views/items/prices.ejs`, `src/views/partials/cart-item.ejs`, `src/public/css/app.css`, `src/public/js/app.js`, `tests/`.
- **Validação:** `npm test` **25/25**; fluxo HTTP do comparador **20/20**; comparação kg/g, L/ml e un; rendimento 500 ml → 5 L = R$ 1,98/L; erros de base/mínimo; melhor loja na demo; CSRF 403 e item inválido 404; contadores e `@teste.local` limpos.
- **Problemas e solução:** o formulário precisava das seis linhas no DOM para o JS revelar as extras; o contexto passou a renderizar seis linhas e o JS só alterna `hidden`. O histórico do item já tinha os dados necessários, então a melhor loja foi calculada no SQL com `DISTINCT ON`.
- **Commit:** `feat: comparação de embalagens e mercados (M9)`

---

## 2026-12-06 — M8 — Meu carrinho com preço unitário

- **Tipo:** feat
- **O que mudou:**
  - nova migration `003_cart.sql`: loja padrão “Mercado”, coluna `purchase_items.unit_price`, backfill `price ÷ quantity` e recriação da view `item_prices`;
  - modelo do carrinho com preço unitário, total da linha em centavos, quantidade em milésimos, leitura do lote e mapeamento do último preço;
  - repositórios com filtros de busca/situação, `LATERAL` do último preço, resumo com total previsto, atualização em lote e troca de loja;
  - rotas `/carrinho` (abrir, iniciar, loja, salvar, finalizar, cancelar) e redirects de `/compras/nova` e `/compras/:id`;
  - views `purchases/cart.ejs` e `partials/cart-item.ejs`, início do carrinho, aba no nav, links na lista, rodapé fixo e CSS/JS progressivo;
  - histórico mostra total da linha e preço unitário.
- **Por quê:** transformar a compra aberta no “modo mercado” da família, com lista compacta, quantidade pega, preço unitário e total previsto antes do caixa.
- **Arquivos principais:** `src/db/migrations/003_cart.sql`, `src/models/purchase.model.js`, `src/repositories/purchase-items.repo.js`, `src/repositories/purchases.repo.js`, `src/services/purchase.service.js`, `src/routes/purchases.routes.js`, `src/views/purchases/cart.ejs`, `src/views/partials/cart-item.ejs`, `src/public/css/app.css`, `src/public/js/app.js`, `tests/`.
- **Validação:** `sum(price)` das compras finalizadas manteve **160.20**; `npm test` **20/20**; fluxo HTTP do carrinho **30/30**; demo com 4 itens, 1 último preço e 2 no filtro “No carrinho”; `node --check` nos arquivos JS; contadores e e-mails de teste limpos.
- **Problemas e solução:** o detalhe do histórico não mostrava o preço unitário; a view `history/show.ejs` foi ajustada para exibir total e unitário. Itens dentro de `<details>` fechados continuam no DOM e são enviados no lote; o formulário usa `formaction` para salvar/finalizar sem aninhar forms.
- **Commit:** `feat: meu carrinho com preço unitário (M8)`

---

## 2026-12-06 — DOC-3 — Estratégia de arquivos formalizada

- **Tipo:** docs
- **O que mudou:**
  - `AGENTS.md` ganhou a seção 10 com fontes de verdade, planejamento obrigatório, execução e conclusão;
  - a regra 1.2 passou a exigir o registro do plano em `.devSpecs/tasks/` e o apontamento no `status.md` antes da implementação;
  - `TAREFAS.md`, `CONTEXT.md` e `HANDOFF.md` foram alinhados ao fluxo.
- **Por quê:** garantir que todo planejamento futuro seja dividido e organizado em arquivos, com progresso e histórico rastreáveis.
- **Arquivos principais:** `AGENTS.md`, `.devSpecs/history.md`, `.devSpecs/status.md`, `TAREFAS.md`, `CONTEXT.md`, `HANDOFF.md`, `PLANO.md`.
- **Validação:** links e Markdown revisados; `git diff --check`; nenhum código de aplicação alterado.
- **Problemas e solução:** risco de o planejamento voltar a ficar só no chat; a regra agora exige arquivo, link no índice e `status.md` antes de codar.
- **Commit:** `docs: formaliza a estratégia de tarefas no AGENTS`

---

## 2026-12-06 — DOC-2 — Reestruturação da documentação

- **Tipo:** docs
- **O que mudou:**
  - criada a pasta `.devSpecs/` com `status.md`, `history.md` e `tasks/`;
  - criadas as especificações `tasks/M8-meu-carrinho.md` e `tasks/M9-comparacao.md`, uma por fase;
  - `TAREFAS.md` passou a apontar para as novas especificações;
  - `AGENTS.md` ganhou o fluxo de leitura e atualização de `status.md` e `history.md`;
  - `CONTEXT.md`, `HANDOFF.md` e `PLANO.md` atualizados para refletir a nova estrutura.
- **Por quê:** separar o detalhe das tarefas, o progresso ao vivo e o histórico de alterações; facilitar a retomada do trabalho e a investigação de problemas futuros.
- **Arquivos principais:** `.devSpecs/*`, `TAREFAS.md`, `AGENTS.md`, `CONTEXT.md`, `HANDOFF.md`, `PLANO.md`.
- **Validação:** links relativos e Markdown revisados; nenhum código de aplicação alterado; `git diff --check`.
- **Problemas e solução:** risco de duplicação entre `TAREFAS.md`, `status.md` e `HANDOFF.md`; responsabilidades separadas (índice, progresso, estado e histórico).
- **Commit:** `docs: cria .devSpecs com status, histórico e tarefas`

---

## Histórico consolidado — M0 a M7

| Fase | Entrega | Status | Referência |
| --- | --- | --- | --- |
| DOC | Governança, `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta | ✅ | `HANDOFF.md` |
| M0 | Docker Compose, Express + EJS, migrations, pool Postgres, `/health`, 404/500 e CSS base | ✅ | `HANDOFF.md` |
| M1 | Registro/login/logout, sessão em Postgres, CSRF, rate-limit, família e convite por código | ✅ | `HANDOFF.md` |
| M2 | Categorias padrão, CRUD de itens/categorias, lista agrupada e filtros | ✅ | `HANDOFF.md` |
| M3 | Compra: iniciar, checklist, comprado/não comprado, preços, finalizar e cancelar | ✅ | `HANDOFF.md` |
| M4 | Histórico de compras, detalhe, preços por item com sparkline e reativação | ✅ | `HANDOFF.md` |
| M5 | PWA, estados vazios/erros, acessibilidade, seed de demonstração e testes | ✅ | `HANDOFF.md` |
| M6 | Redesign mobile-first, paleta “Mercado da Família”, tema claro/escuro e correção de CSS/JS na LAN | ✅ | `HANDOFF.md` |
| M7 | Menu hambúrguer, tema no menu, novo bloco “Adicionar item” e filtros estilizados | ✅ | `HANDOFF.md` |
| GIT | Repositório, remote `origin`, commits e pushes do MVP | ✅ | `HANDOFF.md` |

> Os detalhes de validação de cada fase estão no `HANDOFF.md`; a divisão histórica de tarefas está no `TAREFAS.md`.

## Problemas e soluções conhecidos

| Problema | Solução / observação | Origem |
| --- | --- | --- |
| CSS/JS não carregavam ao abrir o app por IP na LAN | CSP do Helmet emitia `upgrade-insecure-requests` em dev; o directive ficou restrito à produção | M6-7 |
| PWA não instala pelo IP da LAN | Service worker exige contexto seguro (localhost ou HTTPS) | M6-7 |
| `node --watch` não recarrega de forma confiável no Docker/Windows | Reiniciar com `docker compose restart app` após editar `src/app.js` | M0/M6 |
| CSS/JS antigos após alteração em dev | Cache 0 em desenvolvimento e `?v=` nos estáticos | M7 |
| Duas fontes de verdade para carrinho e compra | Decisão: o carrinho é a própria compra aberta (`purchases`) | M8 |
