# M16 — Preços, comparação e histórico

| Campo | Valor |
| --- | --- |
| Fase | M16 |
| Status | ⬜ Pendente |
| Responsável | Agente |
| Atualizado em | 2026-12-09 |
| Painel | [status.md](../status.md) |
| Depende de | M14 (design system) concluído; M15 recomendado antes |

## Objetivo

Transformar as telas de decisão — **preços do item**, **comparação** e **histórico de compras** — em páginas escaneáveis, com a informação mais útil primeiro e sem blocos vazios ou tabelas desproporcionais.

## Diagnóstico de partida

| Achado | Evidência |
| --- | --- |
| Página de preços longa: resumo → formulário sempre aberto → filtros → comparação → gráfico → registros | `src/views/items/prices.ejs:46-227` |
| Sparkline com 1 ponto ocupa um card quase vazio | `src/views/items/prices.ejs:433-444` |
| Tabela completa para uma única variante | `src/views/items/prices.ejs:373-413` |
| Duas nomenclaturas concorrentes: “Comparar embalagens” e “Comparar marcas e mercados” | `src/views/items/prices.ejs:39-42` e `:334` |
| Histórico em cards altos com botão “Ver detalhe” | `src/views/history/index.ejs:29-54` |
| Detalhe do histórico com muita repetição de metadados | `src/views/history/show.ejs:66-118` |

## Escopo

**Entra**

- **Preços do item**
  - reordenar para resumo → comparação → gráfico → registros;
  - formulário “Registrar preço” recolhível, abrindo com erro ou prefill;
  - sparkline só com 2+ pontos, com mínimo/máximo e texto para série curta;
  - comparação com oferta única em cartão compacto e tabela em cards no mobile;
  - filtros em chips/resumo, mantendo a query string.
- **Calculadora `/comparar`**
  - cabeçalho e estados mais claros;
  - explicação curta da diferença para o histórico do produto;
  - link para o histórico do item.
- **Histórico**
  - compras em linhas compactas e clicáveis, com total à direita;
  - detalhe mais enxuto e com totais destacados.

**Não entra**

- Novos cálculos de preço, previsão, gráficos novos ou comparação entre produtos diferentes.
- Alteração da regra de normalização por base (massa/volume/comprimento/contagem).
- Schema, migrations, dependências ou persistência nova.

## Decisões propostas

- O formulário de registrar preço fica em `<details>` fechado por padrão, como os filtros do carrinho.
- A comparação vem antes dos registros brutos; o histórico tabular continua disponível.
- A tabela comparativa continua acessível (`caption`, `scope`) e vira lista de cards em telas estreitas, sem rolagem horizontal escondida.
- O gráfico só aparece com série suficiente; com 1 ponto, mostrar “1 preço registrado” e o valor.
- “Comparar preços” (calculadora A×B) e “Comparar marcas e mercados” (histórico) ganham textos que explicam quando usar cada um.
- Nenhuma conta de dinheiro no SQL; o modelo continua responsável pela normalização.

## Subtarefas

- [ ] **M16-1 — Preços: ordem e registro recolhível**
  - reorganizar as seções da página;
  - transformar o formulário em `<details>` com abertura automática em erro/prefill;
  - revisar microcopy do resumo.
- [ ] **M16-2 — Comparação do produto**
  - oferta única em cartão compacto;
  - tabela → cards no mobile e tabela enxuta no desktop;
  - filtros em chips com “Limpar” claro;
  - manter destaque textual da melhor oferta.
- [ ] **M16-3 — Sparkline e registros**
  - regra de 2+ pontos;
  - mínimo/máximo e legenda;
  - registros com total/unitário/normalizado mais escaneáveis.
- [ ] **M16-4 — Histórico**
  - lista compacta e clicável;
  - detalhe com resumo 2×2 e itens enxutos;
  - links para preços sem espaço morto.
- [ ] **M16-5 — Calculadora `/comparar`**
  - hierarquia do cabeçalho;
  - estado vazio e `<noscript>` claros;
  - link para o histórico do item.
- [ ] **M16-6 — Testes, validação, docs e commit**
  - preservar contratos de filtros e normalização;
  - validar 320/360/768/1280, teclado e sem JS;
  - `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md` e commit.

## Arquivos afetados

- `src/views/items/prices.ejs`
- `src/views/comparison/index.ejs`
- `src/views/history/index.ejs`
- `src/views/history/show.ejs`
- `src/views/partials/price-sparkline.ejs`
- `src/public/css/app.css`
- `src/public/js/calculator.js` (somente ajustes de apresentação, se necessário)
- `src/services/price.service.js`, `src/models/price.model.js` e `src/repositories/reports.repo.js` **somente se** a apresentação exigir um campo já calculável
- `tests/models.test.js`, `tests/services.test.js` (se algum contrato mudar)
- Documentação: `src/views/items/CONTEXT.md`, `src/views/comparison/CONTEXT.md`, `src/views/history/CONTEXT.md`, `src/views/partials/CONTEXT.md`, `src/public/css/CONTEXT.md`, `src/services/CONTEXT.md`, `src/models/CONTEXT.md`

## Critérios de aceite

- [ ] Página de preços não abre com um formulário de uma tela inteira.
- [ ] Sparkline não renderiza card vazio com 1 ponto.
- [ ] Oferta única não ocupa uma tabela inteira.
- [ ] Comparação continua separando bases diferentes e destacando a melhor oferta com texto.
- [ ] Filtros continuam funcionando por query string e sem JS.
- [ ] Histórico tem linhas compactas e clicáveis.
- [ ] Nenhuma mudança na regra de preço/normalização.
- [ ] 320 px sem overflow, contraste AA e teclado validados.
- [ ] `npm test` verde.

## Testes

- **Unitários:** normalização, melhor oferta, ordenação e paridade com `calculator.js`.
- **Integração:** filtros de marca/mercado/tipo/período, escopo por família e 404.
- **Manual:** 320/360/768/1280, teclado, tema claro/escuro, sem JS e leitor de tela.
- **Visual:** screenshots de preços (com 0, 1 e vários pontos) e histórico.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Reordenar esconder o registro de preço | manter CTA “Registrar preço” no topo que abre o formulário |
| Cards no mobile perderem a comparação lado a lado | incluir rótulos em cada card e manter a melhor oferta em destaque |
| Filtros em chips aumentarem complexidade | manter o formulário GET como fallback sem JS |
| Sparkline escondida demais | mostrar resumo textual com mínimo/máximo |
| Testes de texto do histórico quebrarem | ajustar junto e rodar a suíte |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-09 | — | Especificação criada e aprovada; implementação pendente | Nenhum código alterado |
