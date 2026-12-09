# TAREFAS — índice de fases e status

Última atualização: 2026-12-09

## Legenda

| Símbolo | Significado  |
| ------- | ------------ |
| ⬜      | Pendente     |
| 🔄      | Em andamento |
| ✅      | Concluído    |
| ⛔      | Bloqueado    |

> Regra: toda tarefa só vai para ✅ quando cumprir a Definição de Pronto do `AGENTS.md`
> (código + `CONTEXT.md` + tarefa em `.devSpecs/tasks/` + `.devSpecs/status.md` + `.devSpecs/history.md` + `TAREFAS.md` + `HANDOFF.md`). Ao concluir cada fase, fazer um commit.

## Visão por fase

| Fase | Objetivo                                     | Status |
| ---- | -------------------------------------------- | ------ |
| DOC  | Governança e documentação viva               | ✅     |
| M0   | Base técnica (Docker, Express, migrations)   | ✅     |
| M1   | Contas e família                             | ✅     |
| M2   | Lista de itens                               | ✅     |
| M3   | Ida ao mercado (compra)                      | ✅     |
| M4   | Histórico e preços                           | ✅     |
| M5   | Polimento e PWA                              | ✅     |
| GIT  | Repositório e commits                        | ✅     |
| M6   | Redesign mobile-first (skill local)          | ✅     |
| M7   | Ajustes de navegação e lista                 | ✅     |
| M8   | Meu carrinho (modo mercado)                  | ✅     |
| M9   | Comparação de produtos                       | ✅     |
| M10  | Carrinho rápido e compacto                   | ✅     |
| M11  | Calculadora simples de comparação (A × B)    | ✅     |
| M12  | Preços vistos, mercados e embalagem          | ✅     |
| M13  | Comparação do produto (marca/mercado)        | ✅     |
| M14  | Design system 2.0 e navegação                | 🔄     |
| M15  | Lista de compras e carrinho                  | ⬜     |
| M16  | Preços, comparação e histórico               | ⬜     |
| M17  | Conta, família, estados e validação          | ⬜     |

## Tarefas detalhadas (M8+)

O detalhe de cada tarefa fica em `.devSpecs/tasks/` e o progresso ao vivo em `.devSpecs/status.md`.

> Regra permanente (`AGENTS.md`, seção 10): todo planejamento aprovado vira um arquivo em `.devSpecs/tasks/` antes da implementação; este índice apenas aponta para ele.

| ID | Arquivo | Status |
| -- | ------- | ------ |
| M8 | [Meu carrinho](.devSpecs/tasks/M8-meu-carrinho.md) | ✅ Concluído |
| M9 | [Comparação de produtos](.devSpecs/tasks/M9-comparacao.md) | ✅ Concluído |
| M10 | [Carrinho rápido e compacto](.devSpecs/tasks/M10-carrinho-rapido.md) | ✅ Concluído |
| M11 | [Calculadora simples A × B](.devSpecs/tasks/M11-calculadora-simples.md) | ✅ Concluído |
| M12 | [Preços vistos e embalagem](.devSpecs/tasks/M12-precos-e-embalagem.md) | ✅ Concluído |
| M13 | [Comparação do produto](.devSpecs/tasks/M13-comparacao-produto.md) | ✅ Concluído |
| M14 | [Design system 2.0 e navegação](.devSpecs/tasks/M14-design-system-e-navegacao.md) | 🔄 Em andamento |
| M15 | [Lista de compras e carrinho](.devSpecs/tasks/M15-lista-e-carrinho.md) | ⬜ Pendente |
| M16 | [Preços, comparação e histórico](.devSpecs/tasks/M16-precos-comparacao-historico.md) | ⬜ Pendente |
| M17 | [Conta, família, estados e validação](.devSpecs/tasks/M17-conta-estados-e-validacao.md) | ⬜ Pendente |
| INFRA-1 | [Nome dos containers](.devSpecs/tasks/INFRA-1-nome-dos-containers.md) | ✅ Concluído |
| INFRA-2 | [Zerar vestígios do prefixo antigo](.devSpecs/tasks/INFRA-2-vestigios-do-nome.md) | ✅ Concluído |

## Detalhamento

> As fases M0–M7 mantêm o detalhamento histórico abaixo. As novas fases usam os arquivos em `.devSpecs/tasks/`.

| ID    | Etapa | Descrição                                                                 | Responsável | Status | Atualizado em |
| ----- | ----- | ------------------------------------------------------------------------- | ----------- | ------ | ------------- |
| DOC-1 | DOC   | Criar `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` em todas as pastas | Agente      | ✅     | 2026-12-06    |
| M0-1  | M0    | `docker-compose.yml` com app + Postgres 16 (app `3001`, banco `5434` no host) | Agente   | ✅     | 2026-12-06    |
| M0-2  | M0    | `Dockerfile`, `.env.example`, `.dockerignore` e `.gitignore`              | Agente      | ✅     | 2026-12-06    |
| M0-3  | M0    | Express + EJS: `app.js`, `server.js`, health, 404, 500 e placeholder      | Agente      | ✅     | 2026-12-06    |
| M0-4  | M0    | Pool Postgres (`query`, `withTransaction`, `ping`) + runner de migrations | Agente      | ✅     | 2026-12-06    |
| M0-5  | M0    | Migration `001_init.sql` (7 tabelas, índices, view `item_prices`)         | Agente      | ✅     | 2026-12-06    |
| M0-6  | M0    | `seed_family_categories(uuid)` com 11 categorias padrão (idempotente)    | Agente      | ✅     | 2026-12-06    |
| M1-1  | M1    | Registro de usuário (validação + `bcryptjs`)                              | Agente      | ✅     | 2026-12-06    |
| M1-2  | M1    | Login/logout, sessão em cookie (`connect-pg-simple`) e `requireAuth`      | Agente      | ✅     | 2026-12-06    |
| M1-3  | M1    | Criar família, gerar código de convite e chamar o seed de categorias      | Agente      | ✅     | 2026-12-06    |
| M1-4  | M1    | Entrar em família existente por código (bloqueio e confirmação)           | Agente      | ✅     | 2026-12-06    |
| M1-5  | M1    | Tela da família com membros, código e renomeação                          | Agente      | ✅     | 2026-12-06    |
| M2-1  | M2    | Models `Item` e `Category` (validação e constantes)                       | Agente      | ✅     | 2026-12-06    |
| M2-2  | M2    | CRUD de categorias                                                        | Agente      | ✅     | 2026-12-06    |
| M2-3  | M2    | CRUD de itens                                                             | Agente      | ✅     | 2026-12-06    |
| M2-4  | M2    | Lista agrupada por categoria e ordenada por prioridade                    | Agente      | ✅     | 2026-12-06    |
| M2-5  | M2    | Filtros (categoria, prioridade, autor)                                    | Agente      | ✅     | 2026-12-06    |
| M3-1  | M3    | Iniciar compra (loja + puxar itens pendentes)                              | Agente      | ✅     | 2026-12-06    |
| M3-2  | M3    | Checklist: marcar comprado / não comprado                                 | Agente      | ✅     | 2026-12-06    |
| M3-3  | M3    | Registrar preço pago ou preço visto                                       | Agente      | ✅     | 2026-12-06    |
| M3-4  | M3    | Finalizar compra e dar baixa nos itens comprados                          | Agente      | ✅     | 2026-12-06    |
| M3-5  | M3    | Retomar compra aberta (uma por família)                                   | Agente      | ✅     | 2026-12-06    |
| M4-1  | M4    | Lista de compras finalizadas com total gasto                              | Agente      | ✅     | 2026-12-06    |
| M4-2  | M4    | Detalhe da compra (itens, preços, quem marcou)                            | Agente      | ✅     | 2026-12-06    |
| M4-3  | M4    | Histórico de preço por item + sparkline SVG                               | Agente      | ✅     | 2026-12-06    |
| M4-4  | M4    | Reativar item comprado (volta para a lista sem perder histórico)          | Agente      | ✅     | 2026-12-06    |
| M5-1  | M5    | Manifest PWA e ícones                                                     | Agente      | ✅     | 2026-12-06    |
| M5-2  | M5    | Estados vazios, mensagens de erro e 404                                   | Agente      | ✅     | 2026-12-06    |
| M5-3  | M5    | Acessibilidade: foco, contraste, navegação por teclado                    | Agente      | ✅     | 2026-12-06    |
| M5-4  | M5    | Seed de demonstração (família fake com itens e compras)                   | Agente      | ✅     | 2026-12-06    |
| M5-5  | M5    | Testes dos services e repositórios críticos                               | Agente      | ✅     | 2026-12-06    |
| M5-6  | M5    | Fechar o M5: atualizar docs, commitar e **fazer push** para o `origin`    | Agente      | ✅     | 2026-12-06    |
| M6-1  | M6    | Pesquisar skill de frontend/design mobile-first **e paleta de cores adequada ao contexto** (mercado/família), com fonte e licença | Agente | ✅ | 2026-12-06 |
| M6-2  | M6    | Auditar telas, fluxos e checklist mobile-first/acessibilidade             | Agente      | ✅     | 2026-12-06    |
| M6-3  | M6    | Refatorar CSS puro e views EJS com design tokens; **paleta centralizada em variáveis `:root` de fácil troca** e tema claro/escuro | Agente | ✅ | 2026-12-06 |
| M6-4  | M6    | Ajustar responsividade (320–1280), teclado, contraste WCAG AA e alvos de toque | Agente   | ✅     | 2026-12-06    |
| M6-5  | M6    | Validar fluxos, screenshots, atualizar docs e commitar o redesign        | Agente      | ✅     | 2026-12-06    |
| M6-6  | M6    | **Push final** para o `origin` após o M6 e após qualquer tarefa extra gerada no caminho | Agente | ✅ | 2026-12-06 |
| M6-7  | M6    | Corrigir CSS/JS ausentes ao abrir o app por IP na LAN (`upgrade-insecure-requests` só em produção) | Agente | ✅ | 2026-12-06 |
| M7-1  | M7    | Trocar a barra inferior por menu hambúrguer na topbar (mobile) com tema dentro | Agente | ✅ | 2026-12-06 |
| M7-2  | M7    | Redesenhar o bloco “Adicionar item” e estilizar os filtros da lista | Agente | ✅ | 2026-12-06 |
| M7-3  | M7    | Validar menu, tema, filtros, teclado; atualizar docs e commit local | Agente | ✅ | 2026-12-06 |
| M8-1  | M8    | Migration 003: loja padrão, `unit_price`, backfill e view de preços      | Agente      | ✅     | 2026-12-06    |
| M8-2  | M8    | Modelo do carrinho: unitário, total em centavos, lote e último preço     | Agente      | ✅     | 2026-12-06    |
| M8-3  | M8    | Repositórios: filtros, último preço, lote transacional e resumo          | Agente      | ✅     | 2026-12-06    |
| M8-4  | M8    | Service e rotas `/carrinho` (loja, salvar, finalizar, cancelar)          | Agente      | ✅     | 2026-12-06    |
| M8-5  | M8    | Views compactas, início, navegação e CSS do carrinho                     | Agente      | ✅     | 2026-12-06    |
| M8-6  | M8    | JS de totais ao vivo, testes, validação, docs e commit                   | Agente      | ✅     | 2026-12-06    |
| M9-1  | M9    | Modelo de comparação: unidades, rendimento, melhor oferta e diferença    | Agente      | ✅     | 2026-12-06    |
| M9-2  | M9    | Serviço de comparação, melhor preço por loja e extensão de preços        | Agente      | ✅     | 2026-12-06    |
| M9-3  | M9    | Rota e view `/comparar` com validação e resultado em tabela              | Agente      | ✅     | 2026-12-06    |
| M9-4  | M9    | Integração no carrinho e na página de preços, CSS e JS                   | Agente      | ✅     | 2026-12-06    |
| M9-5  | M9    | Testes, validação, documentação e commit                                 | Agente      | ✅     | 2026-12-06    |
| GIT-1 | GIT   | `git init`, `.gitattributes`, identidade local e commits iniciais         | Agente      | ✅     | 2026-12-06    |
| GIT-2 | GIT   | Conectar remote do GitHub e `push -u origin main`                         | Agente      | ✅     | 2026-12-06    |
| M10-1 | M10   | Migration 004: unidade por item da compra e backfill                      | Agente      | ✅     | 2026-12-06    |
| M10-2 | M10   | Modelo, serviço e rotas: adicionar item, atalho ✓ e unidade no lote       | Agente      | ✅     | 2026-12-06    |
| M10-3 | M10   | Views: filtros retráteis, novo produto, linha compacta e stepper          | Agente      | ✅     | 2026-12-06    |
| M10-4 | M10   | CSS compacto e responsivo                                                 | Agente      | ✅     | 2026-12-06    |
| M10-5 | M10   | JS: stepper, chips com foco e guarda de saída                             | Agente      | ✅     | 2026-12-06    |
| M10-6 | M10   | Testes, validação, documentação e commit                                  | Agente      | ✅     | 2026-12-06    |
| M11-1 | M11   | Unidades `m`/`cm`, grupo `length` e migration 005                         | Agente      | ✅     | 2026-12-06    |
| M11-2 | M11   | Cálculo no frontend (`calculator.js`): normalização, diferença e economia    | Agente      | ✅     | 2026-12-06    |
| M11-3 | M11   | Rota GET-only, prefill e remoção do comparador no backend                 | Agente      | ✅     | 2026-12-06    |
| M11-4 | M11   | View das fichas + destaque ao vivo do mais barato                         | Agente      | ✅     | 2026-12-06    |
| M11-5 | M11   | CSS/acessibilidade do destaque e `<noscript>`                             | Agente      | ✅     | 2026-12-06    |
| M11-6 | M11   | Testes (`node:test`), validação, documentação e commit                    | Agente      | ✅     | 2026-12-06    |
| M12-1 | M12   | Migration 006: mercados, nome-base/marca/embalagem e view unificada       | Agente      | ✅     | 2026-12-06    |
| M12-2 | M12   | Modelos de produto, marca, embalagem e observação de preço                | Agente      | ✅     | 2026-12-06    |
| M12-3 | M12   | Repositórios de mercados, observações, histórico e sugestões              | Agente      | ✅     | 2026-12-06    |
| M12-4 | M12   | Serviços/rotas: item com preço, registrar preço e sugestões               | Agente      | ✅     | 2026-12-06    |
| M12-5 | M12   | Views: campos de marca/embalagem e formulário de preço                    | Agente      | ✅     | 2026-12-06    |
| M12-6 | M12   | JS: autocomplete e revelação do mercado                                   | Agente      | ✅     | 2026-12-06    |
| M12-7 | M12   | Normalização por conteúdo no mesmo item (preços e comparador)             | Agente      | ✅     | 2026-12-06    |
| M12-8 | M12   | Testes, validação, documentação e commit                                  | Agente      | ✅     | 2026-12-06    |
| M13-1 | M13   | Consulta de variantes do produto, normalização e melhor oferta            | Agente      | ✅     | 2026-12-06    |
| M13-2 | M13   | Serviço e rota: filtros, agrupamento por base e escopo                    | Agente      | ✅     | 2026-12-06    |
| M13-3 | M13   | View: seção comparativa, filtros e ordenação                              | Agente      | ✅     | 2026-12-06    |
| M13-4 | M13   | CSS e acessibilidade da tabela comparativa                                | Agente      | ✅     | 2026-12-06    |
| M13-5 | M13   | Testes, validação, documentação e commit                                  | Agente      | ✅     | 2026-12-06    |
| INFRA-1 | INFRA | `container_name` `lista-mercado`/`lista-mercado-db` e limpeza de lixo do projeto | Agente | ✅ | 2026-12-08 |
| INFRA-2 | INFRA | `name: lista-mercado`, volume migrado por cópia e remoção dos objetos antigos | Agente | ✅ | 2026-12-08 |
| M14-1 | M14   | Auditoria formal, inventário de componentes e confirmação das decisões    | Agente | ⬜ | 2026-12-09 |
| M14-2 | M14   | Tokens v2: tipografia, espaçamento, raios, elevação e densidade           | Agente | ⬜ | 2026-12-09 |
| M14-3 | M14   | Shell e navegação: topbar, família, “Comparar” e menu                    | Agente | ⬜ | 2026-12-09 |
| M14-4 | M14   | Componentes e layout: botões, campos, chips, listas, tabelas e sidebar   | Agente | ⬜ | 2026-12-09 |
| M14-5 | M14   | Limpeza do CSS, validação, screenshots, docs e commit                    | Agente | ⬜ | 2026-12-09 |
| M15-1 | M15   | Lista: cadastro rápido e hierarquia do formulário                        | Agente | ⬜ | 2026-12-09 |
| M15-2 | M15   | Lista: filtros recolhíveis, chips e agrupamento                          | Agente | ⬜ | 2026-12-09 |
| M15-3 | M15   | Lista: linha compacta, menu de ações e prévia de preço                   | Agente | ⬜ | 2026-12-09 |
| M15-4 | M15   | Carrinho: informação, total, sidebar/sticky e feedback                   | Agente | ⬜ | 2026-12-09 |
| M15-5 | M15   | Testes, validação, documentação e commit                                 | Agente | ⬜ | 2026-12-09 |
| M16-1 | M16   | Preços: ordem das seções e registro recolhível                           | Agente | ⬜ | 2026-12-09 |
| M16-2 | M16   | Comparação do produto: oferta única, cards e filtros                     | Agente | ⬜ | 2026-12-09 |
| M16-3 | M16   | Sparkline com 2+ pontos e registros mais escaneáveis                     | Agente | ⬜ | 2026-12-09 |
| M16-4 | M16   | Histórico: lista compacta e detalhe enxuto                               | Agente | ⬜ | 2026-12-09 |
| M16-5 | M16   | Calculadora `/comparar`: hierarquia e estados                            | Agente | ⬜ | 2026-12-09 |
| M16-6 | M16   | Testes, validação, documentação e commit                                 | Agente | ⬜ | 2026-12-09 |
| M17-1 | M17   | Categorias: edição sob demanda                                           | Agente | ⬜ | 2026-12-09 |
| M17-2 | M17   | Família: copiar/compartilhar convite e renomear sob demanda              | Agente | ⬜ | 2026-12-09 |
| M17-3 | M17   | Auth, microcopy e glossário do produto                                   | Agente | ⬜ | 2026-12-09 |
| M17-4 | M17   | Estados vazios, onboarding e erros                                       | Agente | ⬜ | 2026-12-09 |
| M17-5 | M17   | Validação final, screenshots, docs e commit                              | Agente | ⬜ | 2026-12-09 |

> **Nota DOC-4 (2026-12-06):** "`CONTEXT.md` em todas as pastas" (DOC-1) passa a valer literalmente: toda pasta versionada tem o arquivo, exceto `.git/` e `node_modules/`. As subpastas de `src/views/`, `src/public/`, `src/db/migrations/`, `docs/m6/` e `skills/` também têm o seu.

> Ordem executada: M4 → M5 → GIT-2 → **M6** (redesign). O M6 começou após o push do M5 e usa apenas a skill local em `skills/frontend-mobile-first/` (sem skill global e sem dependência de runtime), com a paleta contextual em variáveis `:root`.
>
> O **M4** fechou com docs + commit local. O **M5** fechou com docs + commit + **push**. O **push final** acontece depois do **M6** e de qualquer tarefa extra que surgir no caminho.

## Histórico de atualizações

| Data       | O que mudou                                                     |
| ---------- | --------------------------------------------------------------- |
| 2026-12-06 | Criação da estrutura de governança e detalhamento de M0–M5      |
| 2026-12-06 | M0 concluído e validado (Docker, Express/EJS, migrations, seed) |
| 2026-12-06 | Repositório git inicializado, convenções e 2 commits iniciais   |
| 2026-12-06 | M1 concluído e validado (contas, sessão, família e convite)     |
| 2026-12-06 | M2 concluído e validado (itens, categorias, agrupamento e filtros) |
| 2026-12-06 | M3 concluído e validado (compra, checklist, preços, finalizar e cancelar) |
| 2026-12-06 | M6 registrado (redesign mobile-first após o push), com skill local em `skills/` |
| 2026-12-06 | GIT-2 concluído (remote `origin` e push inicial para o GitHub) |
| 2026-12-06 | M6 ajustado: paleta contextual e variáveis CSS de fácil troca |
| 2026-12-06 | Fechamento do M4 e do M5 exige commit + push |
| 2026-12-06 | Push final movido para depois do M6 (e de tarefas extras) |
| 2026-12-06 | Push do M5 mantido; push final após o M6 |
| 2026-12-06 | M4-1 concluído (histórico de compras finalizadas) |
| 2026-12-06 | M4-2 concluído (detalhe da compra finalizada) |
| 2026-12-06 | M4-3 concluído (histórico de preços com sparkline SVG) |
| 2026-12-06 | M4-4 concluído (reativar item comprado); M4 finalizado |
| 2026-12-06 | M5-1 concluído (manifest, ícones e service worker mínimo) |
| 2026-12-06 | M5-2 concluído (estados vazios, erros e 404 consistentes) |
| 2026-12-06 | M5-3 concluído (skip link, foco, contraste e alvos de toque) |
| 2026-12-06 | M5-4 concluído (seed de demonstração idempotente) |
| 2026-12-06 | M5-5 concluído (testes com node:test e limpeza garantida) |
| 2026-12-06 | M5-6 concluído; M5 finalizado e publicado no GitHub |
| 2026-12-06 | M6-1 concluído (skill local + paleta Mercado da Família) |
| 2026-12-06 | M6-2 concluído (auditoria mobile-first + plano do redesign) |
| 2026-12-06 | M6-3 concluído (tokens, paleta, tema claro/escuro e nav inferior) |
| 2026-12-06 | M6-4 concluído (alvos, teclado, contraste e validação final) |
| 2026-12-06 | M6-5 concluído (fluxo 29/29, screenshots e commit do redesign) |
| 2026-12-06 | M6-6 concluído; M6 e o MVP publicados no GitHub |
| 2026-12-06 | M6-7 concluído (CSS/JS na LAN por IP) |
| 2026-12-06 | M7 concluído (menu hambúrguer, tema no menu, novo bloco de item e filtros) |
| 2026-12-06 | M7 publicado no GitHub |
| 2026-12-06 | M6-7 concluído (acesso por IP na LAN com CSS/JS; CSP de produção preservada) |
| 2026-12-06 | DOC-2: `.devSpecs/` criado com status, histórico e tarefas; TAREFAS vira índice das novas fases |
| 2026-12-06 | DOC-3: estratégia de arquivos formalizada no `AGENTS.md` (seção 10) |
| 2026-12-06 | M8 concluído (carrinho em lote, preço unitário, total previsto, filtros e rodapé fixo) |
| 2026-12-06 | M9 concluído (comparador de embalagens, rendimento, melhor loja e integração no carrinho) |
| 2026-12-06 | M10 e M11 planejados e registrados em `.devSpecs/tasks/`; M10 em andamento |
| 2026-12-06 | M10 concluído (filtros retráteis, novo produto no carrinho, ✓, chips, setinhas, unidade por compra e guarda de saída) |
| 2026-12-06 | Fases invertidas: M11 = calculadora simples (A × B), M12 = preços/embalagem; arquivos renomeados |
| 2026-12-06 | DOC-4: `CONTEXT.md` em todas as pastas + perguntas obrigatórias de alinhamento e de início |
| 2026-12-06 | M13 registrado (comparação do produto por marca/mercado); `product_name` entra no M12 |
| 2026-12-06 | M11 concluído (calculadora A × B no frontend, `m`/`cm`, migration 005 e remoção do comparador de backend) |
| 2026-12-06 | M12 concluído (mercados, preço visto/pago, produto/marca/embalagem, histórico unificado e normalização) |
| 2026-12-06 | M13 concluído (comparação do produto por marca, mercado, embalagem e base) |
| 2026-12-08 | INFRA-1 concluído (containers `lista-mercado`/`lista-mercado-db` e limpeza só do projeto) |
| 2026-12-08 | INFRA-2 concluído (projeto/imagem/rede/volume `lista-mercado*` e docs sem o prefixo antigo) |
| 2026-12-09 | M14–M17 planejados (design system, lista/carrinho, preços/histórico e conta/estados); M14 em andamento |
