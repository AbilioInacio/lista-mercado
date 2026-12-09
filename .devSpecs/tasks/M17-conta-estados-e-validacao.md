# M17 — Conta, família, estados e fechamento

| Campo | Valor |
| --- | --- |
| Fase | M17 |
| Status | ⬜ Pendente |
| Responsável | Agente |
| Atualizado em | 2026-12-09 |
| Painel | [status.md](../status.md) |
| Depende de | M14, M15 e M16 concluídos |

## Objetivo

Eliminar os últimos atritos de conta, família, categorias e estados vazios, padronizar a linguagem do produto e fazer a validação final do redesign com documentação e commit.

## Diagnóstico de partida

| Achado | Evidência |
| --- | --- |
| Toda categoria é um formulário com input + Salvar | `src/views/categories/index.ejs:62-98` |
| Código de convite sem botão de copiar/compartilhar | `src/views/family/index.ejs:19-29` |
| Renomear família sempre visível | `src/views/family/index.ejs:11-16` |
| “Entrar em outra família” com destaque de card principal | `src/views/family/index.ejs:45-50` |
| Falta padronizar “lista”, “carrinho”, “compra”, “mercado” e “preços” | microcopy de views |
| Auth funcional, mas sem mostrar/ocultar senha | `src/views/auth/login.ejs`, `registro.ejs` |
| Estados vazios existem, mas com padrões diferentes | views de lista, carrinho, histórico e preços |

## Escopo

**Entra**

- **Categorias**
  - exibir nome + contagem e ações;
  - renomear sob demanda (sem input permanente em toda linha).
- **Família**
  - copiar código de convite com fallback sem JS;
  - compartilhar quando houver Web Share API;
  - renomear sob demanda;
  - reorganizar “Entrar em outra família” como ação secundária.
- **Auth**
  - mostrar/ocultar senha como melhoria progressiva;
  - revisar foco, erros e autocomplete;
  - padronizar microcopy.
- **Estados e linguagem**
  - glossário único: Lista → Carrinho → Compra finalizada → Preços;
  - estados vazios, erros e onboarding consistentes;
  - revisar 403/404/409/429/500.
- **Fechamento**
  - validação final de acessibilidade, contraste, teclado, 320–1280, Lighthouse e `npm test`;
  - screenshots das telas principais;
  - atualização de toda a documentação viva e commit.

**Não entra**

- Offline real/cache do service worker, notificações, login social, foto/código de barras.
- Novas regras de negócio ou schema.
- Dependências novas.

## Decisões propostas

- “Copiar código” usa `navigator.clipboard` quando disponível e, sem JS, mantém o código visível para cópia manual.
- Renomear categoria/família usa `<details>` ou link de edição, mantendo o POST atual.
- A linguagem passa a ser: **Lista** (planejamento), **Carrinho** (ida ao mercado), **Compra finalizada** (histórico) e **Preços** (histórico do produto).
- Nenhum texto de teste é alterado sem atualizar a expectativa correspondente.
- O fechamento inclui atualizar a skill local e o checklist de frontend, se o redesign introduzir padrões novos.

## Subtarefas

- [ ] **M17-1 — Categorias**
  - linha somente leitura por padrão;
  - edição sob demanda com foco e cancelar;
  - manter confirmação e contagem de itens.
- [ ] **M17-2 — Família**
  - copiar/compartilhar convite;
  - renomear sob demanda;
  - reorganizar a ação de entrar em outra família.
- [ ] **M17-3 — Auth e microcopy**
  - mostrar/ocultar senha;
  - revisar labels, erros e foco;
  - aplicar o glossário ao app.
- [ ] **M17-4 — Estados e erros**
  - padronizar estados vazios e onboarding;
  - revisar 403/404/409/429/500;
  - conferir mensagens de sucesso.
- [ ] **M17-5 — Validação final e fechamento**
  - 320/360/768/1280, teclado e leitor de tela;
  - contraste AA nos dois temas e Lighthouse;
  - `npm test` e fluxo completo;
  - screenshots em `docs/`;
  - atualizar `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `status.md`, `history.md` e commit.

## Arquivos afetados

- `src/views/categories/index.ejs`
- `src/views/family/index.ejs`
- `src/views/family/entrar.ejs`
- `src/views/auth/login.ejs`, `registro.ejs`
- `src/views/errors/*.ejs`
- `src/views/partials/*.ejs` (microcopy e estados)
- `src/public/css/app.css`
- `src/public/js/app.js` (copiar senha/código e melhorias progressivas)
- `docs/` (screenshots e registro do redesign)
- `skills/frontend-mobile-first/references/*` (se necessário)
- Documentação: `src/views/CONTEXT.md`, subpastas de views afetadas, `src/public/js/CONTEXT.md`, `src/public/css/CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, `.devSpecs/status.md`, `.devSpecs/history.md`

## Critérios de aceite

- [ ] Categorias não exibem input editável em todas as linhas.
- [ ] Código de convite pode ser copiado; sem JS, continua visível.
- [ ] Renomear família não ocupa espaço permanente.
- [ ] Login/registro com mostrar/ocultar senha e foco correto.
- [ ] Glossário aplicado nas telas principais.
- [ ] Estados vazios e erros consistentes.
- [ ] Fluxo completo 100% com teclado e sem JS.
- [ ] Contraste AA nos dois temas e Lighthouse de acessibilidade ≥ 95.
- [ ] `npm test` verde; screenshots e docs atualizados.
- [ ] Nenhuma dependência nova.

## Testes

- **Fluxo completo:** registro, login, família, item, carrinho, finalizar, histórico, preços, reativar e tema.
- **Manual:** 320/360/768/1280, teclado, leitor de tela, copiar/colar, sem JS.
- **Automatizado:** `npm test`; checagem de contraste da skill.
- **Visual:** screenshots de lista, carrinho, preços, histórico, categorias, família, login e erro.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Copiar convite falhar em contexto inseguro | fallback com seleção manual e mensagem clara |
| Renomear sob demanda esconder a ação | link “Renomear” visível e acessível |
| Mudança de microcopy quebrar testes | atualizar expectativas na mesma entrega |
| Mostrar/ocultar senha expor dados | botão com `aria-pressed` e rótulo explícito |
| Fechamento apressado | checklist do `AGENTS.md` e DoD completos |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-09 | — | Especificação criada e aprovada; implementação pendente | Nenhum código alterado |
