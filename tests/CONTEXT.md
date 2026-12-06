# CONTEXT — tests/

## Objetivo

Testes automatizados do MVP usando o runner nativo `node:test` (sem framework ou dependência nova). Cobrem os modelos puros e os fluxos críticos de services/repositórios contra o PostgreSQL.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `models.test.js` | Unitários sem banco: `parsePrice`/`formatPrice`, `parseBought`, quantidade, `price.toCents`, preço unitário/total da linha em centavos, validação do lote do carrinho e `buildSparkline` (0, 1 e vários pontos) |
| `calculator.test.js` | Unitários da calculadora A × B (sem DOM): normalização por kg/L/m/cm/un, multiplicador vazio, base mista, entrada inválida, economia no mesmo tamanho, empate, contagem/pct e parse pt-BR |
| `services.test.js` | Integração com banco: registro/login, item, compra até finalizar, histórico (lista e detalhe), preços pagos/vistos, reativação, carrinho em lote, melhor loja e escopo por família |

## Como rodar

```bash
docker compose exec app npm test
# ou, fora do Docker:
npm test
```

O runner é `node --test "tests/**/*.test.js"` (script `test` do `package.json`).

## Regras dos testes de integração

- Usam o `DATABASE_URL` já configurado (Postgres do projeto); se o banco não responder, falham com mensagem clara.
- Criam usuários/famílias com e-mails únicos `@teste.local` e removem **somente** esses dados no `finally`.
- Nenhum teste toca na conta real nem na `Família Demo`.
- Os contadores de `users`, `families`, `items`, `purchases` e `purchase_items` são comparados antes/depois para detectar vazamento.
- O pool é fechado no final de cada arquivo.

## Armadilhas

- `node:test` roda cada arquivo em processo próprio; não compartilhar estado entre arquivos.
- Bcrypt custa ~300 ms por registro de teste (custo 12) — é esperado.
- Não usar dados fixos de e-mail sem timestamp: rodar duas vezes deve continuar limpo.
