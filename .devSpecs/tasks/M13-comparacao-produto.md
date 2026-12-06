# M13 — Comparação do produto (marcas, mercados e embalagens)

| Campo | Valor |
| --- | --- |
| Fase | M13 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M12 (produto/marca/embalagem, mercados e histórico unificado) concluído |

## Objetivo

Transformar os **detalhes do item** na visão de decisão do produto: mostrar todas as variantes do mesmo produto (nome-base) cruzando **marca × mercado × embalagem × tipo × período**, com preço normalizado comparável, e deixar o usuário cruzar como preferir por filtros e ordenação.

> A calculadora do M11 continua sendo a ferramenta de bolso, separada e sem banco. O M13 é a visão histórica do produto.

## Decisões

- Agrupamento por **`items.product_name`** (nome-base definido no M12): `(family_id, lower(btrim(product_name)))`.
- Fonte dos preços: view `item_price_history` (M12: compras finalizadas ∪ observações manuais) + `items` (marca e embalagem) + `stores`.
- **Nenhuma tabela nova**; o índice `items (family_id, lower(btrim(product_name)))` já entra no M12.
- Comparação sempre **por base**: massa (kg), volume (L), comprimento (m), contagem (un). Bases diferentes **nunca** são cruzadas: a tela separa em seções e avisa.
- Quando o item é embalagem (`is_package`), o preço normalizado usa o conteúdo (`2 × 800 g` → R$/kg). A unidade de referência é exibida como R$/kg, R$/L, R$/m ou R$/un (por 100 quando o valor ficar abaixo de R$ 0,10).
- A **melhor oferta** de cada base é a de menor preço normalizado, com marca, mercado, situação e data.
- Filtros e ordenação por **query string**, renderizados no servidor; funciona sem JS.
- O botão “Comparar embalagens” continua abrindo a calculadora (M11), pré-preenchido com a variante atual.
- Sem dependências novas.

## Escopo

**Entra**

- Seção “Comparar marcas e mercados” em `GET /itens/:id/precos`.
- Consulta que reúne as variantes do produto com marca, embalagem, mercado, tipo e data.
- Preço normalizado por base e destaque da melhor oferta.
- Filtros: marca, mercado, tipo (pago/visto), período e ordenação.
- Estados vazios e aviso de bases diferentes.

**Não entra**

- Criar/editar produtos ou variantes (fica no cadastro de itens do M12).
- Gráficos novos, previsão de preço, comparação entre produtos diferentes.
- Alterações na calculadora do M11.

## Consulta

- `listProductVariants(familyId, productName, filters)` em `reports.repo.js`:
  - junta `item_price_history` com `items` (por `item_id`) e `stores`/snapshot;
  - filtra por `family_id` e por `lower(btrim(product_name)) = lower(btrim($2))`;
  - aplica marca, mercado, tipo e período no SQL;
  - devolve `brand`, `package_quantity`, `package_unit`, `is_package`, `store_name`, `kind`, `unit_price`, `quantity`, `unit`, `observed_at`/`finished_at`.
- Modelo calcula o normalizado por base e ordena; o SQL nunca faz conta de dinheiro.
- Ordenação padrão: menor preço normalizado; alternativas: mais recente, marca, mercado.

## Rota

| Rota | Função |
| --- | --- |
| `GET /itens/:id/precos?marca=&mercado=&tipo=&periodo=&ordem=` | Detalhe do item + seção comparativa do produto |

- Parâmetros inválidos são ignorados (nunca chegam ao SQL).
- Item inexistente ou de outra família → 404.

## Tela

```text
Leite · comparação do produto

Melhor oferta: Italac 1 L · Mercado Central · R$ 4,20/L

[ Marca ▾ ] [ Mercado ▾ ] [ Tipo ▾ ] [ Período ▾ ] [ Ordem ▾ ]

Marca    Embalagem   Mercado        Situação  Data        Preço   Normalizado
Italac   1 L         Central        Pago      12/11/2026  R$ 4,20 R$ 4,20/L   ← melhor
Ninho    400 g       Bom Preço      Visto     10/11/2026  R$ 5,49 R$ 13,73/kg
```

- Tabela acessível (`caption`, `scope`), com rolagem horizontal no mobile.
- Destaque textual “melhor” na linha vencedora (não só cor).
- Uma seção por base quando o produto tiver variantes em bases diferentes (ex.: leite em L e em kg), com aviso de que não são comparáveis entre si.
- Estado vazio: “Ainda não há preços suficientes deste produto” + ação para registrar preço.
- Uma única variante: mostra a linha e a dica “cadastre outras marcas para comparar”.

## Subtarefas

- [x] **M13-1 — Consulta e normalização**
  - `listProductVariants` com filtros no SQL e escopo por família;
  - cálculo do normalizado por embalagem no model;
  - melhor oferta por base;
  - testes unitários e de consulta.
- [x] **M13-2 — Serviço e rota**
  - normalização dos parâmetros (marca, mercado, tipo, período, ordem);
  - agrupamento por base e montagem das seções;
  - `GET /itens/:id/precos` passa a receber os filtros;
  - 404 e escopo por família.
- [x] **M13-3 — View e filtros**
  - seção “Comparar marcas e mercados” com tabela e destaque;
  - barra de filtros/ordenação por query string;
  - estados vazios e aviso de bases diferentes.
- [x] **M13-4 — CSS e acessibilidade**
  - tabela responsiva, destaque com texto, contraste e 320 px.
- [x] **M13-5 — Testes, validação, docs e commit**
  - integração com dados de marcas/mercados/embalagens;
  - validação manual em 320 px, teclado e sem JS;
  - `CONTEXT.md` de repositories/models/services/routes/views/public, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md`;
  - commit `feat: comparação do produto por marca e mercado (M13)`.

## Arquivos afetados

- `src/repositories/reports.repo.js`
- `src/models/price.model.js` (grupos/base e normalização no servidor)
- `src/models/constants.js` (tabela de grupos de unidade)
- `src/services/price.service.js`
- `src/routes/items.routes.js`
- `src/views/items/prices.ejs`
- `src/public/css/app.css`
- `tests/models.test.js` (inclui teste de paridade com `calculator.js`)
- `tests/services.test.js`

## Critérios de aceite

- [x] A página do item mostra as variantes do mesmo produto (marca, embalagem, mercado, tipo e data).
- [x] Preço normalizado correto, inclusive com embalagem (`2 × 800 g`).
- [x] Melhor oferta destacada por base, com texto além da cor.
- [x] Filtros de marca, mercado, tipo e período e ordenação funcionam por query string.
- [x] Bases diferentes aparecem separadas, com aviso de não comparabilidade.
- [x] Escopo por família; item de outra família → 404.
- [x] Funciona sem JS, em 320 px e no teclado (validação estática de CSS/estrutura).
- [x] Nenhuma tabela nova e nenhuma dependência nova.

## Testes

### Unitários — 22/22 em `models.test.js`

- normalização de variante em embalagem (400 g) e solta (1 L);
- melhor oferta por base e empate pela data;
- agrupamento por base (massa/volume/comprimento/contagem);
- ordenação por preço/recente/marca/mercado e fallback para `preco`.

### Integração — fluxo com banco

- produto com 3 variantes em 2 mercados e 2 bases devolve as linhas certas;
- filtros de marca, mercado e tipo reduzem o conjunto;
- ordenação e período são normalizados;
- bases diferentes separam as seções e a melhor oferta é marcada;
- item de outra família → 404;
- chamada sem filtros (usada por `/comparar`) não carrega variantes.

### Manual

- 320 px, teclado, contraste e leitor de tela: validados por CSS/estrutura (tabela com rolagem horizontal, selects de 48 px, destaque textual), sem navegador redimensionável no ambiente;
- fluxo HTTP com e sem filtros e produto temporário de duas bases; dados removidos ao final.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Nome-base digitado de formas diferentes fragmenta o grupo | sugestões do M12 casam pelo nome-base; backfill `= name` evita agrupar por engano |
| Cruzar bases incompatíveis | seções separadas por base + aviso explícito |
| Consulta lenta com muitos preços | índice do M12 + filtros no SQL + `LIMIT` por seção |
| Tabela larga no celular | rolagem horizontal com cabeçalho fixo e colunas enxutas |
| Destaque só por cor | selo textual “melhor” na linha |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada e aprovada; depende do M12 | — |
| 2026-12-06 | M13-1 | Plano apresentado e autorizado: consulta com filtros SQL, normalização/ordenação/agrupamento no model e testes unitários | — |
| 2026-12-06 | M13-1 | `listProductVariants` com filtros SQL; `fromVariantRow`, `sortVariants` e `groupVariantsByBase`; rótulos de base; testes unitários | `npm test` **42/42**; consulta real do demo: 2 variantes de “Leite”, seção volume, melhor R$4,90/L; filtros seen=0, paid=2, marca inexistente=0, 7 dias=2 |
| 2026-12-06 | M13-2 | `price.service.getItemPrices` com filtros opcionais, `normalizeVariantFilters`, variantes/seções/marcas; rota de preços repassa `req.query`; `listProductBrands` | HTTP 200 em `/precos` com filtros válidos e inválidos; serviço retornou 2 variantes de “Leite” com `tipo=paid&periodo=7&ordem=recente`, seção volume e melhor R$4,90/L; `npm test` 42/42 |
| 2026-12-06 | M13-3 | Seção “Comparar marcas e mercados” com barra de filtros, seções por base, tabela acessível, melhor oferta e estados vazio/filtrado | HTTP 200; “Leite” mostrou seção volume e melhor R$4,90/L; produto temporário de duas bases mostrou massa/volume, aviso de bases diferentes, marcas A/B e filtros por marca/tipo; vazio filtrado e “cadastre outras marcas” |
| 2026-12-06 | M13-4 | CSS da tabela comparativa, seções, melhor oferta e filtros (rolagem horizontal em 320 px) | CSS `?v=20261206-8` servido; tabela com `min-width: 680px` dentro de wrapper com `overflow-x: auto`; selects do filtro com 48 px |
| 2026-12-06 | M13-5 | Teste de integração do M13, validação final, docs e commit | `npm test` **43/43**; contadores restaurados (13 itens, 5 mercados, 0 observações, 5 compras, 21 linhas); limitação de navegador registrada |
