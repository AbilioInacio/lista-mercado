# M11 — Calculadora simples de comparação (A × B)

| Campo | Valor |
| --- | --- |
| Fase | M11 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M9 (comparação) concluído — esta fase **substitui** a UI de 6 linhas |

## Objetivo

Trocar o comparador de 6 linhas (com rendimento e tabela) por duas fichas que se preenchem em segundos no corredor do mercado: preço, medida por unidade e, opcionalmente, quantos itens vêm no pacote. No fim, dizer qual é mais barato e quanto se economiza.

## Decisões

- **Somente duas ofertas** (A e B). Sem nome, sem rendimento/diluição, sem tabela.
- Campos por oferta: **Preço (R$)**, **Medida por unidade**, **Unidade** e **Quantos (multiplicador)**, opcional com padrão `1`.
- Total = `medida × quantos` (ex.: 12 rolos × 30 m = 360 m).
- Normalização por unidade-base: **R$/kg, R$/L, R$/m, R$/un**.
- **O cálculo é 100% do frontend** (`src/public/js/calculator.js`). O backend só renderiza a página e o histórico do item; **não há POST, validação de oferta nem cálculo no servidor**.
- **Destaque ao vivo:** assim que os dois lados estiverem válidos, o bloco de inputs do mais barato recebe uma marcação visual (borda + selo “Mais barato”), atualizada a cada digitação.
- **Exibição escolhida: opção C** — preço normalizado **e** economia no mesmo tamanho:
  - cada ficha mostra o preço por unidade-base;
  - o resultado mostra o mais barato, a diferença por unidade-base e “para os mesmos 360 m, B custaria R$ 12,60 — economia de R$ 2,70”.
- **Unidades novas de comprimento: `m` e `cm`** (grupo `length`, base metros), liberadas também no cadastro de itens.
- `pct` continua contando como `un`.
- Nada é persistido; recarregar limpa as fichas.
- **Escopo bem separado:** esta calculadora serve à decisão do momento e não consulta o catálogo. A comparação histórica por marca, mercado e embalagem vive nos detalhes do item e é a fase **M13**.
- Sem recálculo no servidor: a página sem JavaScript mostra as fichas e um aviso `<noscript>` de que o cálculo precisa de JS.
- Sem dependências novas.
- **Exceção ao “sem migration” (autorizada em 2026-12-06):** a `purchase_items_unit_check` da migration 004 não aceita `m`/`cm`; como a compra copia `items.unit`, entra a **migration 005** ampliando o `CHECK`. O M12 passa a começar na migration **006**.

## Escopo

**Entra**

- Duas fichas com preço, medida, unidade e multiplicador.
- Grupos massa, volume, comprimento e contagem.
- Cálculo no navegador: normalizado, diferença, economia no mesmo tamanho e destaque do mais barato.
- `<noscript>` explicando a limitação.
- Pré-preenchimento da ficha A pelos links do carrinho e da página de preços (valores iniciais, sem cálculo no servidor).
- Manutenção do painel “Histórico do item” quando aberto por `?item=` (dados só de leitura).

**Não entra**

- POST, validação de oferta ou cálculo no servidor; `comparison.model.js` e `comparison.service.js` saem.
- Terceira oferta, ofertas com nome, rendimento, histórico de comparações.
- Persistência, gráficos, dependências.

## Cálculo (frontend)

- Preço normalizado em centavos por base: `preço ÷ (medida × quantos)`, com base em milésimos (mesmo padrão do M9).
- Exibição do normalizado: até 1 unidade-base (`R$/kg`, `R$/L`, `R$/m`, `R$/un`); quando o valor ficar abaixo de R$ 0,10, mostrar por 100 unidades-base (`R$/100 m`).
- Diferença normalizada: `|A − B|` na mesma base.
- Economia no mesmo tamanho:
  - tamanho de referência = maior total entre A e B;
  - custo do outro lado nesse tamanho = `preço_normalizado × tamanho`;
  - economia = `|preço_A − preço_B|` para o mesmo tamanho (ou diferença dos preços quando os totais são iguais).
- Empate técnico (mesmo normalizado) → nenhum bloco destacado e mensagem “mesmo preço”.
- Entrada incompleta ou base mista → nenhum destaque, resultado neutro (sem erro de servidor).
- Tudo em inteiros (centavos e milésimos); nenhum `float` de domínio.
- O módulo é escrito para rodar no navegador e ser importável pelo `node:test` (guard `module.exports`), permitindo testar a matemática sem navegador.

## Tela

```text
Comparar preços

┌ Produto A ─────────────┐   ┌ Produto B ─────────────┐
│ Preço      R$ [ 9,90 ] │   │ Preço      R$ [ 8,50 ] │
│ Medida        [ 30 ] m │   │ Medida        [ 40 ] m │
│ Quantos       [ 12 ]   │   │ Quantos       [  8 ]   │
└────────────────────────┘   └────────────────────────┘

A é mais barato
A: R$ 2,75/100 m · B: R$ 2,66/100 m
Para os mesmos 480 m, A custaria R$ 13,20 — economia de R$ 0,30.
```

- Duas fichas lado a lado no desktop, empilhadas no mobile.
- Rótulo “Quantos (pacotes/rolos)” para não confundir com a medida.
- O bloco da ficha mais barata ganha **borda de destaque + selo “Mais barato”** no próprio cartão de inputs, ao vivo; o empate não destaca ninguém.
- Resultado em bloco `aria-live="polite"`, sem tabela; o destaque não depende só de cor (selo textual).
- Estados: ficha incompleta ou base mista → resultado neutro (“Preencha os dois lados”) e nenhum destaque.
- Sem JavaScript: fichas visíveis + `<noscript>` “Ative o JavaScript para calcular a comparação”.
- Ficha A é pré-preenchida por `?price=&quantity=&unit=` (link do carrinho/preços); `quantos=1`.

## Rotas

| Rota | Função |
| --- | --- |
| `GET /comparar` | Renderiza as duas fichas (vazias ou pré-preenchidas por `?item=`/link do carrinho) e o histórico do item |

- **Sem `POST /comparar`**: o cálculo acontece no navegador. O backend não valida nem calcula ofertas.

## Subtarefas

- [x] **M11-1 — Unidades de comprimento**
  - `m` e `cm` em `UNITS`/`UNIT_VALUES`;
  - migration 005 ampliando o `CHECK` de `purchase_items.unit`;
  - grupo `length` no cálculo (base metros);
  - testes de normalização.
- [x] **M11-2 — Módulo de cálculo no frontend**
  - `src/public/js/calculator.js` com parse de preço/medida/quantos;
  - normalização por base, diferença e economia no mesmo tamanho;
  - retorno pronto para a view (textos e qual lado é o mais barato);
  - guard `module.exports` para testar no `node:test`.
- [x] **M11-3 — Rota GET-only e limpeza do backend**
  - `GET /comparar` renderiza as fichas (prefill por query e histórico via `price.service`);
  - remover `POST /comparar`, `comparison.model.js` e `comparison.service.js`;
  - remover os testes de backend do comparador.
- [x] **M11-4 — View e destaque ao vivo**
  - duas fichas com os quatro campos;
  - `calculator.js` escuta `input`/`change`, calcula e aplica classe/selo no cartão mais barato;
  - resultado com normalizado, diferença e economia no mesmo tamanho;
  - `<noscript>`.
- [x] **M11-5 — CSS e acessibilidade**
  - fichas, estado `.is-cheapest` (borda + selo), resultado e responsivo 320 px;
  - `aria-live` no resultado e selo textual (não só cor).
- [x] **M11-6 — Testes, validação, docs e commit**
  - unitários da matemática via `node:test` (sem navegador);
  - validação manual em 320 px, teclado e com/sem JS;
  - `CONTEXT.md` de models/services/views/public, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md`;
  - commit `feat: calculadora simples de comparação (M11)`.

## Arquivos afetados

- `src/models/constants.js`
- `src/db/migrations/005_length_units.sql` (novo)
- `src/routes/comparison.routes.js`
- `src/views/comparison/index.ejs`
- `src/public/js/calculator.js` (novo)
- `src/public/css/app.css`
- `src/public/js/app.js` (remove o bloco de adicionar/remover linhas)
- `tests/calculator.test.js` (novo)
- `tests/models.test.js` (remove os testes do comparador antigo)
- `tests/services.test.js` (remove o teste de POST/contexto do comparador antigo)
- `src/models/comparison.model.js` (removido)
- `src/services/comparison.service.js` (removido)

## Critérios de aceite

- [x] Duas fichas com preço, medida, unidade e multiplicador opcional.
- [x] `12 × 30 m por R$ 9,90` = 360 m e preço normalizado legível.
- [x] O cartão do mais barato recebe **borda + selo “Mais barato” ao vivo**, a cada digitação.
- [x] Informa a diferença normalizada e a economia no mesmo tamanho.
- [x] `m`/`cm` funcionam e `100 cm = 1 m`.
- [x] Misturar m com kg (ou outra base) não destaca ninguém e mostra mensagem clara.
- [x] Multiplicador vazio = 1; entrada incompleta não destaca ninguém.
- [x] Links do carrinho/preços pré-preenchem a ficha A.
- [x] Layout funciona em 320 px e teclado; **sem JS** mostra o aviso `<noscript>`.
- [x] Nenhuma rota POST, nenhum cálculo no backend; nada persistido. A única migration é a 005, que só amplia o `CHECK` de unidade para `m`/`cm`.

## Testes

### Unitários (módulo `calculator.js`, via `node:test`) — 9/9

- 12 × 30 m / R$ 9,90 → 360 m, R$ 2,75/100 m e economia de R$ 0,34 no mesmo tamanho;
- normalização de `cm` para metros (`100 cm = 1 m`);
- multiplicador vazio e `1` produzem o mesmo resultado;
- base mista → resultado nulo (sem destaque);
- entrada incompleta/inválida → resultado nulo;
- economia no mesmo tamanho (totais diferentes);
- empate técnico → nenhum vencedor;
- contagem/pct na mesma base;
- parse de preço pt-BR, `R$` e quantidade com vírgula.

### Integração — HTTP manual

- `GET /comparar` logado responde 200 com as duas fichas, `<noscript>`, selo e resultado;
- sem POST: a calculadora não tem `<form>` e `POST /comparar` responde 404;
- prefill por `?item=...&price=9,90&quantity=30&unit=m` marcou preço, medida e unidade;
- `?item=` mostrou o painel “Histórico de Arroz” com melhor loja;
- item de outra família, UUID inválido e item inexistente → 404;
- `/js/calculator.js` e `/css/app.css` respondem 200 com o `?v=` novo.

### Manual

- 320 px, teclado, contraste e leitor de tela: validados por estrutura/CSS (fichas em 1 coluna até 720 px, alvos existentes ≥ 44 px, `aria-live` e selo textual). Limitação: sem navegador redimensionável no ambiente, não houve captura visual;
- destaque ao vivo com os dois lados válidos: lógica coberta pelos unitários e pelo DOM ligado a `input`/`change`;
- página sem JavaScript mostra o aviso `<noscript>` (confirmado no HTML renderizado).

## Riscos

| Risco | Mitigação |
| --- | --- |
| Sem JS não há cálculo | aviso `<noscript>` explícito; decisão aceita para manter o backend fora |
| Destaque depender só de cor | selo textual “Mais barato” + borda |
| Cálculo divergir do esperado | módulo puro testado no `node:test` com centavos/milésimos inteiros |
| Muitas casas decimais no normalizado | exibir por 100 unidades-base quando ficar abaixo de R$ 0,10 |
| Arredondamento da diferença/economia | calcular em inteiros e formatar só no fim |
| Confundir “quantos” com a medida | rótulo explícito e multiplicação mostrada no resultado |
| Unidade nova quebrar itens antigos | `m`/`cm` são aditivas; nenhum item existente é tocado |
| Perder o contexto do item | manter o painel de histórico e o prefill do link |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada e aprovada; substitui a UI do M9 | — |
| 2026-12-06 | — | Escopo ajustado: cálculo 100% no frontend, destaque ao vivo do mais barato, `/comparar` só GET e remoção de `comparison.model/service` | — |
| 2026-12-06 | M11-1 | Plano detalhado apresentado e autorizado; incluída a migration 005 para liberar `m`/`cm` no `CHECK` de `purchase_items` e M12 renumerado para 006 | — |
| 2026-12-06 | M11-1 | `m`/`cm` em `UNITS`, migration `005_length_units.sql` e grupo `length` no cálculo | Migration aplicada; `CHECK` inclui `m`/`cm`; insert de teste em `m` e `cm` em transação com rollback |
| 2026-12-06 | M11-2 | `calculator.js` puro com parse, normalização, diferença, economia, empate e base mista | 9 testes unitários via `node:test` |
| 2026-12-06 | M11-3 | `/comparar` GET-only, prefill por item/query e histórico via `price.service`; removidos `comparison.model/service` e o JS antigo | `POST /comparar` → 404; 404 para item de outra família/inválido |
| 2026-12-06 | M11-4 | View com duas fichas, resultado `aria-live`, `<noscript>` e destaque ao vivo | HTML renderizado com fichas/selo; cálculo/estado cobertos pelos unitários |
| 2026-12-06 | M11-5 | CSS das fichas, `.is-cheapest`, selo textual, resultado e responsivo | CSS servido 200; fichas em 1 coluna até 720 px; sem resíduos do comparador antigo |
| 2026-12-06 | M11-6 | Testes, validação HTTP, docs e commit | `npm test` 34/34; fluxo HTTP validado; documentação atualizada |
