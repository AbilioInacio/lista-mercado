# HANDOFF — estado atual do projeto

Última atualização: 2026-12-09

## Resumo

App de lista de compras compartilhada por família. MVP web/PWA com Node.js + Express + EJS + PostgreSQL + Docker, SQL puro e renderização no servidor. M0 a M13 prontos e validados, incluindo **M8 (Meu carrinho)**, **M9 (comparação)**, **M10 (carrinho rápido e compacto)**, **M11 (calculadora A × B)**, **M12 (preços vistos, mercados, marca e embalagem)** e **M13 (comparação do produto)**. O planejamento das fases fica em `.devSpecs/`. Em 2026-12-09, o redesign e as melhorias de UX foram planejados em **M14–M17**; a M14 (design system e navegação) está em andamento.

## Estado atual

- **Fases concluídas:** DOC, DOC-2, M0, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12, M13, INFRA-1 e INFRA-2.
- **Fase atual:** **M14 (Design system 2.0 e navegação)** — plano aprovado, implementação não iniciada; a primeira subtarefa é a auditoria formal (M14-1). O MVP anterior (M0–M13) está fechado. Novas fases entram em `.devSpecs/tasks/` antes da implementação.
- **Planejamento (DOC-2):** `.devSpecs/` com `status.md`, `history.md` e `tasks/`; `TAREFAS.md` virou índice das novas fases.
- **Regras de planejamento (DOC-3):** todo novo planejamento de fase/feature vira um arquivo em `.devSpecs/tasks/` antes da implementação, com `status.md` e `history.md`; formalizado no `AGENTS.md` (seção 10).
- **Regras de documentação (DOC-4):** toda pasta versionada tem `CONTEXT.md` (exceto `.git/` e `node_modules/`); antes de alterar plano ou código o agente pergunta se pode iniciar, e após o alinhamento faz uma pergunta final sobre algo mais a informar.
- **Ambiente:** `docker compose up -d` sobe app + Postgres. App em http://localhost:3001 e, na mesma rede Wi-Fi, por IP da máquina (ex.: http://192.168.0.70:3001); banco em `localhost:5434`. Nomes fixos: **`lista-mercado`** (app) e **`lista-mercado-db`** (banco) via `container_name`; o projeto Compose usa `name: lista-mercado` (imagem `lista-mercado-app`, rede `lista-mercado_default`, volume `lista-mercado_pgdata`).
- **Banco:** 6 migrations aplicadas; 9 tabelas + views `item_prices`/`item_price_history`. A conta/família real foi preservada e há uma família **Família Demo** criada pelo seed (2 usuários, 2 famílias, 12 itens, 3 compras).
- **Auth:** registro/login/logout, sessão em Postgres (30 dias, `rolling`), CSRF, rate-limit, família automática e convite por código.
- **Lista (M2):** CRUD de itens e categorias, agrupamento por categoria, prioridade, autor, filtros e confirmação de remoção.
- **Compra (M3):** iniciar com loja, checklist, comprado/não comprado/sem marcação, preço total opcional, total gasto, finalizar e cancelar.
- **Histórico (M4-1):** lista de compras finalizadas com loja, data, autor, contagens por situação e total gasto; link no nav.
- **Detalhe (M4-2):** `GET /historico/:id` somente leitura, com resumo, itens por categoria, situação, quantidade, preço, quem marcou e observações; link em cada compra.
- **Preços (M4-3):** `GET /itens/:id/precos` com pago vs visto, preço total e unitário, loja/data, resumo e sparkline SVG gerada no servidor (sem JS); links na lista e no detalhe do histórico.
- **Reativar (M4-4):** item comprado volta para `pending` sem perder id nem histórico; botão na página de preços e aviso quando já está na lista.
- **PWA (M5-1):** manifest completo, ícones 192/512 + maskable, favicon SVG, apple-touch-icon e service worker mínimo (sem cache); registro em `js/app.js`.
- **Estados/erros (M5-2):** formulários abrem sozinhos quando a lista/categorias estão vazias; compra sem itens e telas sem dados têm ação; 403/404/409 mostram mensagem específica e link de volta.
- **Acessibilidade (M5-3):** skip link para `#conteudo`, `:focus-visible`, `aria-current` no nav, alvos de toque de 44px, `aria-label` nos botões repetidos e contraste WCAG AA verificado.
- **Seed demo (M5-4):** `npm run db:seed:demo` cria `demo@lista.local` / `demo1234` com 11 itens, 2 compras finalizadas e 1 aberta; idempotente e com `--reset`.
- **Testes (M5-5):** `npm test` com `node:test`: 16 testes cobrindo modelos e os fluxos críticos (auth, item, compra, histórico, preços e reativação), com limpeza garantida.
- **Skill M6 (M6-1):** `skills/frontend-mobile-first/` com guia mobile-first, checklist adaptado das Web Interface Guidelines (MIT) e paleta **Mercado da Família** validada em WCAG AA.
- **Auditoria M6-2:** achados priorizados em `skills/frontend-mobile-first/references/audit.md`; principais: overflow em `/categorias`, topbar de 114 px, radios de 21 px e selects de 13 px.
- **Redesign (M6-3):** tokens “Mercado da Família” em `:root`, tema claro/escuro/auto na sessão, nav inferior no mobile, checklist com segmented control, categorias sem overflow e PWA na cor `#1f6b4a`.
- **Validação (M6-4):** alvos ≥44 px (marca, Sair, ações e “Ver preços”), teclado validado em details/radios/nav, 22 pares de contraste e Lighthouse 100 em acessibilidade.
- **Fechamento (M6-5):** fluxo completo 29/29, screenshots em `docs/m6/` e commit local do redesign.
- **Ajustes M7:** menu hambúrguer no mobile (links, tema e Sair), nav inline e tema no rodapé no desktop; tile novo de “Adicionar item”; filtros com selects próprios e cabeçalho.
- **Git:** `main` sincronizada com `origin/main` no GitHub (`AbilioInacio/lista-mercado`); push do M7 feito.
- **Acesso na LAN (M6-7):** o app abre por IP na rede com CSS e JS. A CSP do Helmet mantém `upgrade-insecure-requests` **só em produção**; em dev ele é removido para o navegador não tentar `https://` nos estáticos.
- **Carrinho rápido (M10):** filtros retráteis, bloco “Adicionar produto” com o mesmo formulário da lista, atalho “Só adicionar”, ✓ de um toque, chips de quantidade/preço que abrem o campo, setinhas de quantidade por unidade, unidade editável por item da compra (migration 004) e diálogo “Salvar e sair / Sair sem salvar / Cancelar”.
- **Carrinho (M8):** `/carrinho` é o modo mercado da compra aberta, com lista compacta em `<details>`, filtros (busca, categoria, prioridade, autor e situação), último preço, preço unitário, total da linha e total previsto. Loja padrão “Mercado”, salvamento em lote, finalizar/cancelar e JS progressivo para totais ao vivo. `/compras/nova` e `/compras/:id` redirecionam para `/carrinho`; o histórico mostra total e unitário.
- **Calculadora (M11):** `/comparar` tem duas fichas (preço, medida por unidade, unidade e quantos) e calcula **100% no navegador** por R$/kg, R$/L, R$/m ou R$/un, com diferença, economia no mesmo tamanho e destaque ao vivo do cartão mais barato (borda + selo “Mais barato”). `m`/`cm` entraram nas unidades (migration 005); o backend é GET-only, sem POST, sem cálculo e sem persistência. Pré-preenche a ficha A por `?item=`/link do carrinho e mantém o painel de histórico do item.
- **Preços e embalagem (M12):** `stores` reutilizáveis, `price_observations` para preço visto/pago sem abrir compra e view `item_price_history` unindo compras + observações. `items.name` é o produto (nome-base), com `brand` e embalagem (`is_package`, `package_quantity`, `package_unit`); o carrinho/histórico mostram `2 × 800 g` e o custo normalizado por kg/L/m/un. `/itens/:id/precos` ganhou o formulário de registro e `GET /itens/sugestoes` alimenta o autocomplete; `/comparar` aceita `count` e o link do carrinho usa conteúdo + quantidade.
- **Comparação do produto (M13):** `/itens/:id/precos` mostra “Comparar marcas e mercados” com filtros de marca, mercado, tipo e período e ordenação por menor preço/recente/marca/mercado. As variantes do mesmo `product_name` são agrupadas por base (kg/L/m/un); cada seção tem uma melhor oferta destacada com selo textual. Bases diferentes não são cruzadas e a tabela rola horizontalmente no mobile.

## Redesign e UX (M14–M17)

Plano aprovado em 2026-12-09 a partir de inspeção real da lista, do carrinho, do histórico e da página de preços (temas claro e escuro). A base é incremental: **sem schema, rotas ou regras de negócio novas**.

| Fase | Objetivo | Status |
| --- | --- | --- |
| M14 | Design system 2.0, shell e navegação | 🔄 Em andamento (auditoria pendente) |
| M15 | Lista de compras e carrinho | ⬜ Pendente |
| M16 | Preços, comparação e histórico | ⬜ Pendente |
| M17 | Conta, família, estados e validação final | ⬜ Pendente |

- **M14:** tokens v2, topbar/navegação (incluindo “Comparar”), componentes, layout com sidebar e limpeza do CSS.
- **M15:** cadastro rápido, filtros recolhíveis, linha de item compacta, carrinho com total antes das ações e sidebar/sticky.
- **M16:** página de preços reordenada, registro recolhível, sparkline só com 2+ pontos, comparação em cards no mobile e histórico compacto.
- **M17:** categorias/família sob demanda, copiar convite, auth, glossário, estados e validação final.

## O que foi feito

1. Definição do produto e do escopo do MVP (login, família por convite, lista colaborativa, compra, preços).
2. Arquitetura em camadas: `route → service → model → repository → PostgreSQL`.
3. Modelagem do banco (6 tabelas de domínio + `session` + view de preços).
4. Governança: `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta.
5. M0: Docker Compose, Express + EJS, `helmet`, pool `pg`, runner de migrations, `/health`, 404/500 e CSS base.
6. M1: modelos de usuário/família, repositórios, services de auth/família, sessão `connect-pg-simple`, CSRF, rate-limit, telas de login/registro/família.
7. M2: models de categoria/item e constantes, repositórios, services, rotas de itens/categorias, views da lista e de categorias, JS de confirmação e CSS.
8. M3: model de compra, repositórios de compra e itens da compra, service de compra, rotas `/compras`, telas de início/checklist, alerta de aviso, CSS e mapeamento de 409.
9. M4: histórico de compras finalizadas, detalhe somente leitura, histórico de preços por item com sparkline SVG (sem JS) e reativação de item comprado sem perder histórico.
10. M5: PWA (manifest, ícones e service worker), estados vazios e erros, acessibilidade (foco, contraste, teclado), seed de demonstração e testes com `node:test`.
11. Migrations: schema completo (incluindo `session`) e `seed_family_categories(uuid)`.
12. Git: `git init -b main`, `.gitattributes` (LF) e identidade local configurada.
13. DOC-2: criada a pasta `.devSpecs/` com status, histórico e especificações M8/M9; governança atualizada.
14. DOC-3: estratégia de arquivos formalizada no `AGENTS.md`; todo planejamento futuro vira arquivo em `.devSpecs/tasks/` antes da implementação.
15. M8: migration `003_cart.sql` (loja padrão, `unit_price`, backfill e view), modelo do carrinho, repositórios com último preço e lote, service/rotas `/carrinho`, views compactas, CSS/JS de totais e histórico com unitário.
16. M9: modelo de comparação, serviço, melhor preço por loja, rota/view `/comparar`, integração no carrinho e na página de preços, CSS/JS de linhas e testes.
17. DOC-4: `CONTEXT.md` em todas as pastas (18 novos), granularidade formalizada no `AGENTS.md` e perguntas obrigatórias de alinhamento e de início.
18. M11: unidades `m`/`cm` (migration 005), `calculator.js` com cálculo A × B no navegador, `/comparar` GET-only, remoção do comparador de backend (`comparison.model/service`), view em fichas com destaque ao vivo e `<noscript>`.
19. M12: migration 006 (`stores`, produto/marca/embalagem, snapshot da embalagem, `price_observations` e `item_price_history`), observação manual de preço, autocomplete por nome-base, normalização por conteúdo e integração com o carrinho/calculadora.
20. M13: `listProductVariants` com filtros SQL, normalização/ordenação/agrupamento por base, melhor oferta por seção, seção comparativa com filtros na página de preços e CSS responsivo.
21. INFRA-1: `container_name` `lista-mercado`/`lista-mercado-db` no compose, containers recriados sem perder dados e limpeza restrita aos órfãos do projeto (volume anônimo + cache de build).
22. INFRA-2: `name: lista-mercado` no Compose, volume do banco migrado por cópia para `lista-mercado_pgdata` e remoção do volume, imagem e rede antigos; docs reescritas sem o nome derivado da pasta.

## Validações do DOC-2 (2026-12-06)

- `.devSpecs/` criado com `status.md`, `history.md` e `tasks/M8-meu-carrinho.md`/`tasks/M9-comparacao.md`;
- `TAREFAS.md` aponta para as novas especificações e marca M8/M9 como pendentes;
- `AGENTS.md` inclui o fluxo de leitura e atualização de `.devSpecs/status.md` e `.devSpecs/history.md`;
- `CONTEXT.md`, `HANDOFF.md` e `PLANO.md` atualizados com a nova estrutura;
- links relativos e Markdown revisados; nenhum código de aplicação alterado.

## Decisões tomadas

| Tema               | Decisão                                                             |
| ------------------ | ------------------------------------------------------------------- |
| Plataforma         | Web responsivo (PWA)                                                |
| Stack              | Node.js + Express + EJS + Postgres + Docker, SQL puro               |
| Camada `models`    | Entidades JS puras com validação e constantes (sem SQL)             |
| Hash de senha      | `bcryptjs` (JS puro, sem compilação no Alpine)                      |
| Sessão             | `express-session` + `connect-pg-simple`; cookie `sid`, `httpOnly`, `sameSite=lax`, 30 dias, `rolling`; regeneração no login |
| CSRF               | Token por sessão, `timingSafeEqual`, 403 sem token; token definido antes da validação para a página 403 renderizar |
| Rate-limit         | Em memória: 5 logins falhos/15 min por IP+e-mail; 10 registros/h por IP |
| Família            | Uma por usuário, criada automaticamente no registro                 |
| Convite            | Código de 8 caracteres (sem `I`, `O`, `0`, `1`), rotação manual     |
| Troca de família   | Só quando o usuário é o único membro; com itens, exige confirmação  |
| Compra             | Entidade própria, um mercado por compra, uma compra aberta por família |
| Item não comprado  | Continua `pending` e entra na próxima compra                        |
| Item comprado      | Vai para histórico, mantém o mesmo `id` e o histórico de preço      |
| Checklist          | Copia os itens pendentes no início e sincroniza a cada abertura (itens novos entram) |
| Situação na compra | `bought` aceita `true`, `false` ou `NULL` (sem marcação)            |
| Preço              | Opcional, por item, **total da linha**, com 2 casas; pago se comprado, visto se não comprado |
| Total gasto        | Soma apenas itens comprados; exibido em BRL                         |
| Finalizar          | Baixa só nos comprados (status, `bought_at`, quantidade usada); demais seguem pendentes |
| Cancelar           | Apaga a compra e os `purchase_items`; itens permanecem pendentes    |
| Prioridade         | 3 níveis (1 alta, 2 média, 3 baixa)                                 |
| Categorias         | 11 padrão por família, editáveis; nome único por família (case-insensitive) |
| Remover categoria  | Itens continuam na lista como "Sem categoria" (`ON DELETE SET NULL`) |
| Adicionar item     | Formulário inline na lista (`<details>`), sem página separada       |
| Filtros            | Categoria, prioridade e autor, combináveis por query string         |
| Confirmação        | `data-confirm` em `public/js/app.js`; ações funcionam sem JS        |
| Quantidade         | `numeric(10,3)`; aplicação trata como string decimal (vírgula na tela) |
| Permissões         | Todos os membros editam tudo; autor original nunca muda             |
| Layout EJS         | Composição por `partials/head` + `nav` + `footer`, sem biblioteca   |
| Portas do host     | App `3001` (3000 ocupada), Postgres `5434` (5433 ocupada)           |
| Migrations no boot | Sim em dev (`RUN_MIGRATIONS=true`), configurável                    |
| Commits            | Só com autorização explícita; mostrar `git status`, `git diff --staged` e a mensagem proposta antes |

## Validações do M3

Testado via HTTP e SQL (dados de teste removidos ao final):

- `/compras/nova` deslogado redireciona para `/login`; família sem itens vê o aviso e não inicia compra (400);
- loja vazia retorna 400; compra válida copia os 3 itens pendentes sem marcação;
- segunda compra aberta é bloqueada e redireciona para a compra existente;
- checklist agrupa por categoria, mostra loja, resumo e total inicial `R$ 0,00`;
- marcar comprado com quantidade e preço `12,50`; marcar não comprado com preço `9,90`;
- total gasto soma apenas o comprado (`R$ 12,50`);
- quantidade `0`, preço `abc` e situação inválida retornam 400 preservando o preço digitado;
- erros de validação não alteram o item no banco;
- compra/item de outra família retorna 404;
- finalizar grava `status = 'finished'` e `finished_at`, dá baixa no comprado (quantidade `2.000`), mantém não comprado e sem marcação pendentes;
- preço pago e preço visto ficam gravados em `purchase_items`;
- compra finalizada não abre o checklist e finalizar de novo não quebra;
- item criado durante a compra entra no checklist ao reabrir;
- cancelar apaga a compra e mantém os itens pendentes;
- POST sem `_csrf` retorna 403 com a página de erro renderizando.

## Validações do M4 (em andamento)

M4-1 testado via HTTP e SQL (dados de teste removidos ao final):

- `/historico` deslogado redireciona para `/login`; logado responde 200;
- duas compras finalizadas aparecem com totais `R$ 10,00` e `R$ 5,50`;
- mais recente aparece primeiro;
- contagem de comprados e autor da compra aparecem;
- compra aberta não entra no histórico;
- família sem compras mostra o estado vazio;
- nav tem link para o histórico.

M4-2 testado via HTTP e SQL (dados de teste removidos ao final):

- cada compra do histórico tem o link **Ver detalhe**;
- `GET /historico/:id` de compra finalizada responde 200 e mostra loja, resumo e itens;
- situação comprado/não comprado/sem marcação, quantidade + unidade, preço e quem marcou aparecem;
- item sem preço mostra "Sem preço registrado";
- detalhe não mistura itens de outra compra; total soma só os comprados (`R$ 10,00` e `R$ 7,25`);
- compra aberta, id inválido, id inexistente e compra de outra família retornam 404;
- deslogado redireciona para `/login`; POST sem CSRF continua 403.

M4-3 testado via HTTP e SQL (dados de teste removidos ao final):

- `/itens/:id/precos` deslogado redireciona para `/login`; item da família responde 200;
- histórico distingue **Pago** e **Visto** e mostra total, unitário, loja e data;
- unitários conferem com `preço ÷ quantidade` (`5,00`, `4,00`, `9,00`);
- resumo conta pagos/vistos e mostra último pago e menor pago;
- sparkline com 3 pontos: `polyline`, `role="img"`, aria-label com mínimo/máximo e pontos pagos/vistos diferenciados;
- sparkline com 1 ponto fica centralizado; item sem preço mostra estado vazio e nenhum SVG;
- lista de itens e detalhe do histórico têm link para os preços;
- item de outra família, UUID inválido e item inexistente retornam 404.

M4-4 testado via HTTP e SQL (dados de teste removidos ao final):

- página de preços de item comprado mostra o botão **Reativar na lista**;
- reativar volta o item para `pending`, limpa `bought_at`, preserva o id e o faz aparecer em `/`;
- `purchase_items` e a view `item_prices` continuam intactos, assim como o histórico e o detalhe da compra;
- reativar de novo mostra aviso "já está na lista" sem erro;
- item de outra família, UUID inválido e item inexistente retornam 404 e não alteram nada;
- deslogado vai para `/login`; POST sem CSRF retorna 403 e mantém o item comprado.

M5-1 testado via HTTP (35 verificações):

- manifest servido como `application/manifest+json`, em pt-BR, `standalone`, tema `#0f766e`;
- 3 ícones declarados (192, 512 any e 512 maskable), arquivos existentes e com dimensões corretas;
- `sw.js` servido como JavaScript, com fetch handler e sem cache;
- `js/app.js` registra o service worker;
- páginas incluem manifest, favicon SVG e apple-touch-icon; CSP continua `default-src 'self'`.

M5-2 testado via HTTP (27 verificações):

- lista vazia e categorias vazias abrem o formulário e mostram texto de estado vazio;
- compra sem itens mostra aviso e botão para adicionar; histórico e preços vazios têm ação;
- rota inexistente retorna 404 amigável com o caminho e link para o início;
- recurso inexistente retorna 404 com a mensagem do service ("Item não encontrado.");
- POST sem CSRF retorna 403 com explicação e atalho para novo login;
- sexta tentativa de login retorna 429 com link para o login.

M5-3 testado via HTTP e script (37 verificações):

- skip link presente e `main` com `id="conteudo"` em todas as páginas;
- `aria-current="page"` correto em `/`, `/historico`, `/categorias` e `/familia`;
- CSS com `:focus-visible`, skip link e alvos mínimos de 44px;
- 10 pares de contraste entre tokens >= 4.5:1;
- `aria-label` com o nome do item/categoria em Editar, Remover, Preços e Salvar;
- autofocus no campo certo após erro de item, compra, login e registro.

M5-4 testado via CLI, HTTP e SQL (27 verificações):

- seed cria a família demo com 11 itens, 2 compras finalizadas e 1 aberta;
- login `demo@lista.local` / `demo1234` funciona e cai em `/familia`;
- histórico mostra totais `R$ 37,40` e `R$ 71,10`;
- Arroz tem 2 cotações pagas (5,95 e 6,95) e sparkline de 2 pontos;
- Café tem preço pago e visto;
- checklist aberto tem comprado, não comprado e sem marcação;
- rodar de novo não duplica; `--reset` recria sem sobrar lixo;
- `NODE_ENV=production` recusa (exit 1) e não altera dados;
- conta real preservada (1 família, 1 item, 0 compras).

M5-5 testado no container (16 testes, duas execuções seguidas):

- unitários de modelos: preço, quantidade, `toCents` e `buildSparkline` (0/1/vários pontos);
- integração: registro/login, item, compra até finalizar, histórico, preços pagos/vistos, reativação e escopo por família;
- nenhuma conta `@teste.local` sobra e os contadores de usuários/famílias/itens/compras voltam ao estado inicial;
- `Família Demo` e a conta real permanecem intactas.

M6-1 registrado e validado:

- skill local `skills/frontend-mobile-first/` com `SKILL.md`, checklist adaptado, `NOTICE.md` e `LICENSE` MIT (Vercel Labs);
- três paletas candidatas avaliadas; escolhida **Mercado da Família** (folha + terracota + areia);
- 11 pares de contraste validados pelo script local, todos ≥ 4.5:1;
- nenhuma cor aplicada ainda: o redesign começa na M6-2/M6-3.

M6-2 auditado no navegador real (305–320 px) + análise estática:

- login, registro, família, histórico, preços e 404 sem overflow;
- `/categorias` com overflow de 27 px (largura mínima 332 px);
- topbar com 114 px (marca e nav em 2 linhas); selects dos filtros com 13,3 px;
- radios do checklist com 21 px e `<summary>` com 24 px;
- plano detalhado (tokens, componentes, arquivos, riscos e aceite) registrado em `references/audit.md`;
- nenhum CSS/view do app alterado nesta tarefa.

M6-3 implementado e validado:

- 8 páginas medidas sem overflow horizontal (lista, categorias, família, histórico, detalhe, compra, preços e 404);
- topbar de 55 px e nav inferior fixa no mobile; 5 alvos de 52 px;
- categorias corrigidas com grid `minmax(0,1fr) auto`;
- checklist com situação em botões de 44 px, campos em 2 colunas e observação recolhida;
- tema auto/claro/escuro com `data-theme`, `theme-color` por tema, persistência na sessão e troca sem JS (14 verificações);
- tema preservado ao entrar/criar conta; logout volta para auto;
- contraste dos 22 pares (claro + escuro) ≥ 4.5:1;
- Lighthouse 100 em acessibilidade para lista, compra e preços;
- `npm test` 16/16 e PWA (`manifest`, `/sw.js`, ícones) respondendo 200.

M6-4 validado:

- nenhum alvo interativo abaixo de 44 px nas páginas auditadas (marca 148×44, Sair 52 px, ações e “Ver preços” 44 px);
- nenhum campo com fonte < 16 px; `summary` com 52/44 px;
- teclado: skip link, topbar, nav inferior, `<details>` (Enter) e radios (setas) funcionando; foco visível de 3 px;
- tema claro aplicado em 8 páginas, sem overflow e sem erros de console (404 registra o próprio 404);
- 320 px verificado por largura forçada do `body`: nenhum elemento passa de 321 px;
- contraste 22/22, `npm test` 16/16, tema 14/14, Lighthouse 100 (a11y/boas práticas/SEO) em lista e compra;
- limitação: o navegador embutido não redimensiona para 360/768/1280; validação por `min-content`, CSS e teste de largura forçada.

M6-5 validado e commitado:

- fluxo HTTP completo 29/29 (registro, item, edição, compra, preços, finalizar, histórico, detalhe, reativar e tema), com contadores globais restaurados ao final;
- `npm test` 16/16, contraste 22/22, tema 14/14; `/health`, manifest e service worker em 200;
- screenshots de lista (claro/escuro), compra (escuro) e preços (claro) salvos em `docs/m6/`;
- `docs/m6/README.md` registra paleta, tema, navegação, screenshots e limitações;
- commit local `feat: redesign mobile-first (M6)`; push final feito na M6-6.

M6-6 concluído:

- última rodada: `npm test` 16/16; `/health`, manifest e `/sw.js` em 200; `git diff --check` limpo;
- docs de fechamento commitadas (`docs: conclui o redesign (M6)`) e `git push` para `origin/main`;
- `main` sincronizada com o remoto (sem ahead); MVP encerrado.

M7 validado:

- menu hambúrguer no mobile: links de 48 px, tema 44 px, Sair e `aria-current`; fecha ao clicar fora/Esc e o rótulo alterna Abrir/Fechar;
- nav inline + tema no rodapé permanecem no desktop (≥640 px);
- navegação pelo menu e logout funcionando; tema claro/escuro trocado pelo menu;
- novo tile “Adicionar item” abre/fecha e o formulário mantém 16 px e 48 px;
- filtros com selects de 48 px, chevron próprio e “Limpar filtros” no cabeçalho; filtro por prioridade retorna o item esperado;
- CSS/JS com `?v=` e cache 0 em desenvolvimento (evita HTML novo com CSS antigo);
- `npm test` 16/16, tema 14/14, contraste 22/22 e Lighthouse 100 em acessibilidade (lista e histórico).

M6-7 validado (acesso por IP na LAN):

- causa: a CSP do Helmet emitia `upgrade-insecure-requests` em dev, então o navegador reescrevia `/css/app.css` e `/js/app.js` para `https://` na porta 3001 e o app abria sem estilo e sem interação (localhost escapava por ser origem confiável);
- `GET /login` em `http://192.168.0.70:3001` deixou de enviar o directive;
- `/css/app.css` e `/js/app.js` respondem 200 (`text/css` e `application/javascript`) por HTTP na LAN;
- `/health` responde `{"status":"ok","db":"ok"}`;
- com `NODE_ENV=production` a CSP continua com `upgrade-insecure-requests` (app subido na 3999 dentro do container para conferir);
- limitação: sem HTTPS o service worker não registra, então o PWA não instala pelo IP (só em localhost ou com certificado/túnel HTTPS).

M8 validado (2026-12-06):

- migration `003_cart.sql` aplicada; `sum(price)` das compras finalizadas permaneceu **160.20** (14 compras) e 15 linhas com preço receberam `unit_price`;
- `npm test` **20/20** (modelos + integração), duas execuções seguidas sem sobrar `@teste.local` e com contadores restaurados;
- fluxo HTTP completo do carrinho **30/30**: registro, itens, início sem loja → “Mercado”, validação em lote com 400 e valor preservado, salvar, filtros, finalizar, histórico com total/unitário, preços, segundo carrinho e cancelamento;
- demo verificada em `/carrinho`: 4 itens, 1 com último preço, 2 no filtro “No carrinho”, select de situação e `/compras/nova` → `/carrinho`;
- sem JS, os POSTs funcionam (fluxo HTTP); com JS, o total da linha, o total previsto e o selo atualizam ao digitar;
- limitação: sem navegador redimensionável no ambiente, a validação de 320 px/teclado foi estática (CSS, alvos de 44 px e `padding-bottom` do rodapé fixo).

M9 validado (2026-12-06):

- `npm test` **25/25** (modelos + integração), duas execuções limpas;
- comparação por massa (`1 kg` R$ 10 vs `500 g` R$ 4 → melhor R$ 8,00/kg, +25%), volume e contagem;
- rendimento: `500 ml` R$ 9,90 rendendo `5 L` → R$ 1,98/L de uso, com aviso de base mista;
- menos de duas ofertas e mistura de massa/volume retornam 400 com valores preservados;
- fluxo HTTP do comparador **20/20**: deslogado → login, formulário com 6 linhas (2 ocultas), resultado, erros, pré-preenchimento por item, melhor loja, links no carrinho e nos preços, item inválido 404 e CSRF 403;
- melhores lojas do item vêm de preços pagos em compras finalizadas; a demo abriu `/comparar?item=...` já preenchido;
- limitação: sem navegador redimensionável, 320 px/teclado foram validados por CSS/estrutura (tabela com overflow horizontal e linhas com alvos de 44 px).

M10 validado (2026-12-06):

- migration `004_cart_units.sql` aplicada: 21 linhas com `unit`, 21 iguais ao `items.unit`, 0 divergentes;
- `npm test` **29/29** (modelos + integração), incluindo unidade no lote, `validateQuickItem`, `safeNextPath`, adicionar item pelo carrinho, atalho sem preço e ✓;
- fluxo HTTP: “Só adicionar” respondeu 302 e o produto apareceu na lista (`/`) e no carrinho; item de teste removido do banco ao final;
- navegador: linha compacta com chips e ✓, filtros recolhidos, painel com `− 12 +`, select de unidade e último preço dentro do painel;
- setinha alterou 12 → 13 e atualizou o total; chip abriu o `<details>` e focou o campo; sair com alteração abriu o diálogo; “Cancelar” + reload descartou sem gravar;
- console sem erros; a demo ficou intacta (nenhum salvamento feito na validação visual).

M11 validado (2026-12-06):

- migration `005_length_units.sql` aplicada; `purchase_items_unit_check` passou a aceitar `m`/`cm`;
- insert de teste em `m` e `cm` em `purchase_items` funcionou em transação com rollback;
- `npm test` **34/34** (9 da calculadora + 16 de modelos + 9 subtarefas de integração), sem sobras de `@teste.local`;
- `GET /comparar` logado responde 200 com duas fichas, `<noscript>`, selo e resultado; sem `<form>` e `POST /comparar` responde 404;
- prefill `?item=...&price=9,90&quantity=30&unit=m` marcou preço/medida/unidade e o painel “Histórico de Arroz” apareceu com melhor loja;
- item de outra família, UUID inválido e item inexistente → 404;
- `/js/calculator.js` e `/css/app.css` respondem 200 com o `?v=` novo;
- limitação: sem navegador redimensionável no ambiente, 320 px/teclado/destaque visual foram validados por CSS/estrutura e pelos testes puros do módulo; não houve captura de tela.

M12 validado (2026-12-06):

- migration `006_prices_stores.sql` aplicada: 5 compras → 5 mercados (todas com `store_id`), 13 itens com `product_name`, view com 15 linhas iniciais;
- `npm test` **41/41** (9 da calculadora + 21 de modelos + fluxo de integração com 10 subtarefas), duas execuções limpas;
- HTTP: item “Leite integral M12”/Italac/1 L com preço visto R$4,99 em “Mercado M12 Teste” (normalizado por caixa/espaço); segundo preço pago R$5,49 no mesmo mercado; página de preços com os dois registros;
- UI: item “Leite integral UI M12”/Ninho/`2 × 800 g` apareceu na lista, carrinho e histórico; preço R$6,49 e total R$12,98; normalizado R$8,11/kg no histórico;
- `/comparar?item=` preencheu `800 g`, `count=2` e `12,98`; link do carrinho gerou `quantity=800&unit=g&count=2`;
- sugestões JSON por produto com marca/embalagem/último preço; item de outra família → 404;
- contadores restaurados ao final (13 itens, 5 mercados, 0 observações, 5 compras, 21 linhas); demo intacta;
- limitação: sem navegador redimensionável, 320 px/teclado, autocomplete visual e revelação condicional foram validados por CSS/estrutura e contratos de DOM; não houve captura de tela.

M13 validado (2026-12-06):

- `npm test` **43/43** (9 da calculadora + 22 de modelos + integração com 11 subtarefas);
- consulta real do demo: 2 variantes de “Leite”, seção volume, melhor **R$ 4,90/L**;
- produto temporário de duas bases mostrou massa/volume, aviso de não comparabilidade, marcas A/B e filtros por marca/tipo;
- filtros inválidos ignorados; item de outra família → 404; `/comparar` segue sem carregar variantes;
- contadores restaurados (13 itens, 5 mercados, 0 observações, 5 compras, 21 linhas);
- limitação: sem navegador redimensionável, 320 px/teclado/contraste foram validados por CSS/estrutura; não houve captura de tela.

INFRA-1 validado (2026-12-08):

- `container_name` aplicado: `docker compose ps` mostra **`lista-mercado`** e **`lista-mercado-db`** (banco healthy);
- `GET /health` 200 (`{"status":"ok","db":"ok"}`) e `GET /login` 200 pelos novos containers;
- dados preservados no volume do banco: 5 famílias, 6 usuários, 15 itens, 5 compras e 21 `purchase_items` antes e depois do rename;
- `npm test` no container renomeado: **43/43**, com contadores restaurados;
- limpeza restrita ao projeto: `docker volume prune` liberou 4,26 MB, `docker builder prune` 46,62 MB; `docker volume ls -f dangling=true` vazio e **0 B** de volume recuperável no `docker system df`;
- recursos de outros projetos (`sistemalima`, `infra`/`acta_opus`, `achei-minha-casa`, imagem `gcc:latest`) intocados por decisão do usuário.

INFRA-2 validado (2026-12-08):

- `name: lista-mercado` aplicado; `docker compose ps` mostra projeto `lista-mercado`, containers `lista-mercado`/`lista-mercado-db`, imagem `lista-mercado-app` e rede `lista-mercado_default`;
- volume migrado por cópia com o banco parado (`docker volume create` + `cp -a`, 23 entradas copiadas) e recriado pelo Compose com labels (`docker compose create`) para não emitir aviso de volume externo;
- dados preservados: 5 famílias, 6 usuários, 15 itens, 5 compras e 21 `purchase_items` antes e depois; `/health` 200 (`db: ok`) e `/login` 200;
- `npm test` no container novo: **43/43**;
- removidos após validação: volume antigo, imagem antiga, rede antiga e volume anônimo órfão (9,0 MB) + cache (0,9 MB);
- varredura `git grep -i` pelo prefixo antigo sem resultados no conteúdo final; `docker ps -a`/`docker volume ls`/`docker image ls`/`docker network ls` sem nenhum objeto com o nome antigo;
- exceção consciente: o commit da INFRA-1 (`c0e0988`) mantém as menções antigas em `git show` (decisão de não reescrever histórico);
- 2026-12-08: a pasta no disco foi renomeada para `C:\Users\abili\Desktop\lista-mercado` e a sessão migrou para o novo caminho; containers recriados para o bind mount apontar para lá (health/dados revalidados) e volume anônimo antigo podado (4,5 MB).

## Pendências / dúvidas abertas

- Nenhuma bloqueante.
- M13 e INFRA-1 concluídos; o MVP está fechado.
- O push do M13 e do INFRA-1 não foi feito (commits locais); o push fica a critério do usuário.
- Limpeza pendente **de outros projetos** (não autorizada): stack órfã `achei-minha-casa` (~265 MB, com volume de banco) e imagem `gcc:latest` (2,22 GB). Só saem com autorização explícita.

## Próximo passo

O redesign/UX 2.0 está planejado em **M14–M17**. A tarefa atual é a **M14 (Design system 2.0 e navegação)**, que começa pela auditoria formal (M14-1); nenhuma alteração de código foi feita ainda.

- Ordem de execução: **M14 → M15 → M16 → M17**, uma fase por vez, com commit ao final de cada uma.
- A auditoria da M14-1 pode ajustar detalhes das fases seguintes; mudanças de escopo exigem aprovação e registro no arquivo da tarefa.
- Para evoluir: atualizar a tarefa em `.devSpecs/tasks/`, o `status.md` e o `history.md` a cada entrega.
- A documentação viva (`CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `.devSpecs/`) deve ser atualizada a cada entrega.
- A skill de redesign fica em `skills/frontend-mobile-first/`; a paleta em `references/palette.md`.

## Sequência concluída

1. ~~M4 — histórico e preços; docs + commit local.~~ ✅
2. ~~M5 — polimento e PWA; docs + commit + push.~~ ✅
3. ~~M6 — redesign mobile-first com a skill local, paleta contextual e tema claro/escuro.~~ ✅
4. ~~Push final do M6.~~ ✅
5. ~~M7 — menu hambúrguer, tema no menu, novo bloco de item e filtros.~~ ✅
6. ~~DOC-2 — `.devSpecs/` com status, histórico e tarefas; governança atualizada.~~ ✅
7. ~~DOC-3 — estratégia de arquivos formalizada no `AGENTS.md`.~~ ✅
8. ~~M8 — carrinho em lote, preço unitário, total previsto, filtros e rodapé fixo.~~ ✅
9. ~~M9 — comparador de embalagens, rendimento, melhor loja e integração no carrinho.~~ ✅
10. ~~DOC-4 — `CONTEXT.md` em todas as pastas e perguntas obrigatórias de alinhamento/início.~~ ✅
11. ~~M11 — calculadora A × B no navegador, `m`/`cm`, migration 005 e remoção do comparador de backend.~~ ✅
12. ~~M12 — mercados, preço visto/pago, produto/marca/embalagem, histórico unificado e normalização por conteúdo.~~ ✅
13. ~~M13 — comparação do produto por marca, mercado, embalagem e base, com filtros e melhor oferta.~~ ✅
14. ~~INFRA-1 — containers renomeados para `lista-mercado`/`lista-mercado-db` e limpeza restrita ao projeto.~~ ✅
15. ~~INFRA-2 — projeto/imagem/rede/volume com prefixo `lista-mercado` e docs sem o nome antigo.~~ ✅

## Como rodar

```bash
docker compose up --build -d
curl http://localhost:3001/health
```

- App: http://localhost:3001 — container **`lista-mercado`**
- Pelo celular (mesma rede Wi-Fi): `http://<IP-da-máquina>:3001` — ex.: http://192.168.0.70:3001. O PWA/offline só instala em contexto seguro (localhost ou HTTPS).
- Banco no host: `localhost:5434` (`app` / `app`, banco `mercado`) — container **`lista-mercado-db`**
- Logs: `docker compose logs -f app` (ou `docker logs -f lista-mercado`)
- Migrations manualmente: `docker compose exec app npm run db:migrate`
- Seed de demonstração: `docker compose exec app npm run db:seed:demo` (recriar com `-- --reset`); login `demo@lista.local` / `demo1234`
- Testes: `docker compose exec app npm test` (ou `npm test` fora do Docker)
- Psql direto: `docker exec -it lista-mercado-db psql -U app -d mercado`
- Limpar a demo: executar o seed com `--reset` ou remover a família `Família Demo` (cascata) e o usuário `demo@lista.local`
- Após mudar dependências: `docker compose up --build -d -V` (renova o volume anônimo de `node_modules`)
- Após editar `src/app.js`, reiniciar: `docker compose restart app` (o `node --watch` não recarrega de forma confiável no Docker/Windows)
- Os nomes dos containers vêm de `container_name` (`lista-mercado`/`lista-mercado-db`) e o projeto Compose usa `name: lista-mercado` (imagem `lista-mercado-app`, rede `lista-mercado_default`, volume `lista-mercado_pgdata`).

## Arquivos-chave

- `AGENTS.md` — regras obrigatórias de trabalho.
- `PLANO.md` — produto, escopo, schema e rotas.
- `TAREFAS.md` — índice de fases e status.
- `CONTEXT.md` — mapa do repositório e das camadas.
- `.devSpecs/status.md` — tarefa em andamento e progresso.
- `.devSpecs/history.md` — histórico append-only de alterações.
- `.devSpecs/tasks/M8-meu-carrinho.md` … `.devSpecs/tasks/M13-comparacao-produto.md` — especificações das fases recentes.
- `.devSpecs/tasks/M14-design-system-e-navegacao.md` … `.devSpecs/tasks/M17-conta-estados-e-validacao.md` — planejamento do redesign e das melhorias de UX.
- `.devSpecs/tasks/INFRA-1-nome-dos-containers.md` — rename dos containers e limpeza restrita ao projeto.
- `src/db/migrations/001_init.sql` — schema completo; `003_cart.sql` — loja padrão/unitário; `004_cart_units.sql` — unidade por compra; `005_length_units.sql` — `m`/`cm`; `006_prices_stores.sql` — mercados, produto/marca/embalagem, observações e view unificada.
- `src/app.js` — ordem dos middlewares e rotas.
- `src/services/auth.service.js` e `src/services/family.service.js` — regras de conta/família.
- `src/services/item.service.js` e `src/services/category.service.js` — regras da lista/produto.
- `src/services/purchase.service.js` — regras da compra/carrinho.
- `src/services/price.service.js` — histórico unificado, observação manual e comparação do produto.
- `src/models/price.model.js` — normalização por base, variantes, ordenação e melhor oferta.
- `src/repositories/reports.repo.js` — `listProductVariants`, `listProductBrands` e relatórios.
- `src/views/items/prices.ejs` — histórico, formulário de preço e seção “Comparar marcas e mercados”.
- `src/repositories/stores.repo.js` e `src/repositories/price-observations.repo.js` — mercados reutilizáveis e preços manuais.
- `src/public/js/app.js` — carrinho + autocomplete de produto/embalagem/mercado.
- `src/public/js/calculator.js` — cálculo A × B no navegador (módulo puro + DOM progressivo).
- `src/routes/comparison.routes.js` e `src/views/comparison/index.ejs` — rota GET-only e tela `/comparar`.
- `src/views/items/index.ejs` — lista, formulário inline e filtros.
- `src/views/purchases/cart.ejs` e `src/views/partials/cart-item.ejs` — carrinho compacto, filtros e total previsto.
- `src/views/purchases/show.ejs` — checklist antigo (M3), mantido como referência.
