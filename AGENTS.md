# Regras do projeto — Lista de Mercado (MVP)

> Este arquivo deve ser lido **antes de qualquer alteração** no repositório.
> Última atualização: 2026-12-06

## 0. Contexto rápido

- **Produto:** lista de compras compartilhada por família.
- **Stack:** Node.js + Express + EJS + PostgreSQL + Docker. SQL puro, sem ORM. Renderização no servidor (SSR), instalável como PWA.
- **Documentação viva:** `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e um `CONTEXT.md` em cada pasta.
- **Idioma:** interface e documentação em PT-BR. Moeda BRL.

## 1. Antes de alterar (obrigatório)

1.1 Ler, nesta ordem: `AGENTS.md` → `HANDOFF.md` → `TAREFAS.md` → `CONTEXT.md` da raiz → `CONTEXT.md` da(s) pasta(s) afetada(s).
1.2 Apresentar o plano da mudança (arquivos, o que muda, riscos) e **aguardar aprovação**.
1.3 Em qualquer dúvida sobre requisito, nome, regra ou escopo: **perguntar**. Nunca assumir.

## 2. Durante a alteração

2.1 Fazer a menor mudança que resolve o problema.
2.2 Não alterar arquivos fora do escopo aprovado.
2.3 Seguir os padrões da seção 4 e a arquitetura da seção 6.

## 3. Depois da alteração (obrigatório, na mesma entrega)

3.1 Atualizar o `CONTEXT.md` de **toda** pasta alterada (arquivos, funções, dependências).
3.2 Se a estrutura de pastas mudar, atualizar também o `CONTEXT.md` da raiz.
3.3 Atualizar `TAREFAS.md`: descrição da etapa e status.
3.4 Atualizar `HANDOFF.md`: o que foi feito, decisões, pendências e próximo passo.

## 4. Padrões de código

- SQL puro com parâmetros posicionais (`$1`, `$2`). **Proibido** interpolar entrada do usuário.
- Toda consulta de dados da família filtra por `family_id` do usuário logado.
- Dinheiro: `numeric(10,2)` no banco; tratar como string/centavos na aplicação. **Nunca** `float`.
- Quantidade: `numeric(10,3)`.
- Senhas: `bcryptjs` (custo 12).
- Sessão em cookie `httpOnly`, `sameSite=lax`, `secure` em produção.
- Datas: `timestamptz` no banco; exibição em `America/Sao_Paulo`.
- Nomes de arquivo: `kebab-case`. Tabelas/colunas: `snake_case`. JavaScript: `camelCase`.
- Sem ORM, sem TypeScript no MVP.
- Nenhuma dependência nova sem aprovação.

## 5. Definição de pronto (DoD)

Uma tarefa só pode ir para `✅ Concluído` quando:

- [ ] o código funciona no fluxo real (não só no caminho feliz);
- [ ] o `CONTEXT.md` das pastas afetadas foi atualizado;
- [ ] o `TAREFAS.md` foi atualizado;
- [ ] o `HANDOFF.md` foi atualizado;
- [ ] não há segredos commitados e o `.env.example` está atualizado se houver variável nova.

## 6. Arquitetura e camadas

```
route (HTTP) → service (regra de negócio) → model (entidade + validação) → repository (SQL) → PostgreSQL
```

- `routes/` não contém regra de negócio nem SQL.
- `services/` não conhece `req`/`res`; recebe dados simples.
- `models/` não conhece banco; só valida e normaliza.
- `repositories/` é o **único** lugar com SQL.
- `views/` só renderiza; sem lógica além de formatação.

## 7. Status de tarefas

| Símbolo | Significado  |
| ------- | ------------ |
| ⬜      | Pendente     |
| 🔄      | Em andamento |
| ✅      | Concluído    |
| ⛔      | Bloqueado    |

## 8. Comandos

| Objetivo | Comando |
| --- | --- |
| Subir app + banco | `docker compose up --build -d` |
| Ver logs do app | `docker compose logs -f app` |
| Rodar migrations | `docker compose exec app npm run db:migrate` |
| Rodar local (fora do Docker) | `npm install && npm run dev` (exige `.env` e Postgres em `localhost:5434`) |
| Checar saúde | `curl http://localhost:3001/health` |
| Derrubar | `docker compose down` (dados persistem no volume `pgdata`) |

Portas: app em **3001** no host (3000 já ocupada), Postgres em **5434** no host. Dentro da rede Docker o app fala com `db:5432`.

## 9. Git

- Branch principal: `main`. No MVP, trabalhar direto nela; features maiores podem usar branch curta.
- Identidade local do repositório: `Abílio Inácio <181597487+AbilioInacio@users.noreply.github.com>`.
- Conventional Commits em PT-BR, imperativo: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`.
- Um commit por entrega validada, sempre **depois** de atualizar `CONTEXT.md`, `TAREFAS.md` e `HANDOFF.md`.
- **Ao concluir cada bloco de tarefas (M0, M1, M2...), fazer um commit** com a mensagem `feat:`/`chore:` correspondente à fase.
- Nunca commitar `.env`, `node_modules/` ou dumps de banco.
- Antes de commitar: `git status` e `git diff --staged`.
- Push só quando o usuário pedir; **nunca** `force-push` na `main`.
