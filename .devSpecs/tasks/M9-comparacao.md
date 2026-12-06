# M9 — Comparação de produtos

| Campo | Valor |
| --- | --- |
| Fase | M9 |
| Status | 🔄 Em andamento |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M4 (preços/histórico) e M8 (carrinho) concluídos |

## Objetivo

Ajudar a família a escolher entre embalagens, marcas e mercados, comparando o custo por quantidade normalizada e por rendimento/diluição, além de mostrar o preço atual do carrinho contra o histórico.

## Modos suportados

1. **Embalagens do mesmo produto:** 2 a 6 ofertas com descrição, quantidade + unidade, preço e rendimento opcional.
2. **Preço atual vs histórico:** unitário do carrinho comparado ao último pago e ao menor já pago.
3. **Comparador avulso:** a mesma calculadora, sem vínculo com item ou carrinho.
4. **Outros mercados:** melhor unitário por loja, a partir das compras finalizadas.

## Decisões

- Calculadora **temporária**: as ofertas não são salvas; recarregar limpa o formulário.
- A comparação por quantidade usa uma base normalizada: `R$/kg`, `R$/L` ou `R$/un`.
- A comparação por **concentração** usa rendimento/diluição: ex.: 500 ml a R$ 9,90 rendendo 5 L → R$ 1,98/L de uso.
- O histórico lê a view `item_prices` (somente compras finalizadas com preço).
- Sem novas tabelas e sem dependências novas.

## Cálculos

### Grupos de unidade

| Grupo | Unidades | Base |
| --- | --- | --- |
| Massa | `kg`, `g` | grama |
| Volume | `L`, `ml` | mililitro |
| Contagem | `un`, `pct` | unidade |

- Misturar grupos na mesma comparação gera erro claro (`kg` com `L`, por exemplo).
- Valores sempre em centavos inteiros; sem `float`.

### Preço normalizado

- Massa: `centavos × 1000 ÷ gramas` → `R$/kg`.
- Volume: `centavos × 1000 ÷ mililitros` → `R$/L`.
- Contagem: `centavos ÷ unidades` → `R$/un`.

### Rendimento

- Entrada opcional: quantidade de uso + unidade (ex.: 5 L).
- Custo de uso = `preço ÷ rendimento`.
- Oferta sem rendimento usa a própria quantidade da embalagem como quantidade de uso.
- Ofertas com e sem rendimento são comparadas pelo custo de uso; a tela avisa quando a base é diferente.

### Resultado

Para cada oferta:

- quantidade por embalagem;
- preço normalizado;
- quantidade de uso e custo de uso (quando houver rendimento);
- classificação;
- melhor oferta;
- diferença percentual em relação à melhor.

## Rotas

| Rota | Função |
| --- | --- |
| `GET /comparar` | Formulário vazio ou pré-preenchido por `?item=<id>` |
| `POST /comparar` | Valida as ofertas e renderiza o resultado sem salvar |
| `GET /itens/:id/precos` | Ganha a seção “Comparar mercados” e o botão “Comparar embalagens” |

## Tela

- Quatro linhas iniciais; com JS, adicionar/remover até seis.
- Cada linha: descrição/marca, quantidade, unidade, preço unitário e rendimento opcional.
- Sem JS, o formulário funciona com as quatro linhas fixas.
- Resultado em tabela acessível, com `<caption>`, cabeçalhos e a melhor oferta destacada.
- Estados vazios: item sem histórico, menos de duas ofertas válidas e unidades incompatíveis.
- Na página de preços: último pago, menor pago, melhor loja e variação contra o preço atual.

## Subtarefas

- [ ] **M9-1 — Modelo de comparação**
  - normalização de massa, volume e contagem;
  - cálculo do preço normalizado e do custo de uso;
  - validação de rendimento e de grupos incompatíveis;
  - melhor oferta, classificação e diferença percentual;
  - testes unitários.

- [ ] **M9-2 — Serviço e consultas de histórico**
  - `comparison.service.js` para montar ofertas e resultado;
  - consulta de melhor preço por loja em `reports.repo.js`;
  - extensão de `price.service.js` com último pago, menor pago e melhor loja;
  - escopo por família e tratamento de item inexistente.

- [ ] **M9-3 — Rota e view `/comparar`**
  - `comparison.routes.js` e registro em `src/app.js`;
  - `views/comparison/index.ejs` com quatro linhas e resultado;
  - validação e re-renderização preservando os valores;
  - acessibilidade e estados vazios.

- [ ] **M9-4 — Integração no carrinho e na página de preços**
  - link “Comparar” no item do carrinho com nome e preço atual;
  - seção “Comparar mercados” em `items/prices.ejs`;
  - botão “Comparar embalagens” pré-preenchido;
  - CSS e JS progressivo.

- [ ] **M9-5 — Testes, validação, documentação e commit**
  - testes unitários e de integração;
  - validação manual em 320 px, teclado, contraste, sem JS e com JS;
  - atualizar `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md` e `history.md`;
  - commit `feat: comparação de embalagens e mercados (M9)`.

## Arquivos afetados

- `src/models/comparison.model.js`
- `src/services/comparison.service.js`
- `src/services/price.service.js`
- `src/repositories/reports.repo.js`
- `src/routes/comparison.routes.js`
- `src/app.js`
- `src/views/comparison/index.ejs`
- `src/views/items/prices.ejs`
- `src/views/purchases/cart.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js`
- `tests/models.test.js`
- `tests/services.test.js`

## Critérios de aceite

- [ ] Comparar embalagens diferentes do mesmo produto por preço normalizado.
- [ ] Comparar por rendimento/diluição quando informado.
- [ ] Destacar a melhor oferta e mostrar a diferença percentual.
- [ ] Mostrar quantidade por embalagem de cada oferta.
- [ ] Mostrar último pago, menor pago e melhor loja no histórico do item.
- [ ] Comparar o preço atual do carrinho com o histórico.
- [ ] Erro compreensível ao misturar unidades incompatíveis.
- [ ] Funcionar sem JS e com JS.
- [ ] Não persistir ofertas e não criar tabelas.
- [ ] Escopo por família e item inexistente com 404.

## Testes

### Unitários

- normalização `g`/`kg` e `ml`/`L`;
- preço normalizado com arredondamento;
- rendimento e custo de uso;
- melhor oferta, classificação e diferença percentual;
- erro de grupos incompatíveis.

### Integração

- comparação avulsa com duas ofertas;
- pré-preenchimento por item;
- comparação por loja a partir de compras finalizadas;
- item sem histórico com estado vazio;
- item de outra família com 404;
- CSRF e validação.

### Manual

- 320 px, teclado, contraste e leitor de tela;
- fluxo completo com e sem JavaScript;
- conferência dos cálculos com exemplos reais.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Mistura de unidades | validar grupo antes de calcular e exibir erro claro |
| Comparação injusta com/sem rendimento | mostrar a base usada e avisar quando for diferente |
| Arredondamento | cálculo em centavos inteiros; `numeric` no banco |
| Histórico insuficiente | estado vazio com ação para registrar preços |
| Escopo aberto | modos bem delimitados, sem persistência |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada | — |
| 2026-12-06 | M9-1 | Plano aprovado e início do modelo de comparação | — |

## Commit previsto

```text
feat: comparação de embalagens e mercados (M9)
```
