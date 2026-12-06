# Paleta contextual — Lista de Mercado

Pesquisa feita em **2026-12-06** para o redesign do M6. O objetivo é uma paleta que
comunique **frescor, organização e confiança** (mercado) sem perder o **acolhimento
familiar** (lista compartilhada), com contraste WCAG AA.

## Candidatas avaliadas

| Candidata | Cores principais | Leitura | Prós | Contras |
| --- | --- | --- | --- | --- |
| **A. Fresh Food Market** ([GEC Designs](https://gecdesigns.com/color-palettes/e-commerce/fresh-food-market)) | `#1B4332`, `#40916C`, `#74C69D`, `#CCE3DE`, `#F6FFF8` | hortifruti, natural, asseado | verde profundo passa confiança; fundo claro | só verdes: família fica fria; faltam cores de alerta |
| **B. Mercado da Família** (escolhida) | folha `#1F6B4A`, terracota `#B84A1F`, areia `#FBF8F1` | feira + cozinha + papel de lista | frescor + calor humano; neutro quente reduz o ar clínico | exige disciplina no accent para não competir com o verde |
| **C. Teal & Amber** (paleta atual) | `#0f766e`, `#b45309`, `#f8fafc` | app genérico de finanças | familiar, contraste ok | pouco ligada a mercado/família; visual frio e comum |

## Escolha: B — Mercado da Família

- **Verde-folha** = frescor, hortifruti, organização e confiança.
- **Terracota** = calor de família, comida caseira e urgência suave (usado com parcimônia).
- **Areia** = papel de lista/feira, mais acolhedor que branco puro e menos clínico.
- **Tinta verde-escura** mantém a unidade de matiz com o verde (bordas e sombras tintadas).

### Paleta base (tokens de origem)

| Token | Hex | Uso |
| --- | --- | --- |
| `--leaf-950` | `#0F2E21` | texto sobre verde claro, sombras fortes |
| `--leaf-900` | `#143A29` | topbar/realces escuros |
| `--leaf-800` | `#1B5038` | hover do primário |
| `--leaf-700` | `#1F6B4A` | **primário** (ações, links) |
| `--leaf-600` | `#2F8460` | apoio, gráficos |
| `--leaf-100` | `#DCEFE4` | fundos de sucesso/seleção |
| `--clay-700` | `#9C3B17` | accent escuro, prioridade alta |
| `--clay-600` | `#B84A1F` | **accent** (destaques pontuais) |
| `--clay-100` | `#F8E4D8` | fundo de aviso suave |
| `--sand-50` | `#FBF8F1` | fundo da página |
| `--sand-100` | `#F3EDE0` | superfícies alternadas |
| `--sand-200` | `#E2D9C8` | bordas/divisores |
| `--ink-900` | `#18221C` | texto principal |
| `--muted-600` | `#56655C` | texto secundário |
| `--success-700` | `#1B6B45` | sucesso |
| `--warning-700` | `#7A5300` | atenção |
| `--danger-700` | `#A12424` | erro/perigo |

> Os nomes acima são a **paleta base**. No CSS, os componentes usam **tokens
> semânticos** (`--color-primary`, `--color-bg`, `--color-text`, `--color-muted`,
> `--color-border`, `--color-success`, `--color-warning`, `--color-danger`,
> `--priority-high/medium/low`). Trocar a paleta = editar só o bloco base.

### Contraste (WCAG 2.1, calculado)

| Par | Razão | AA normal (4.5) |
| --- | --- | --- |
| Tinta `#18221C` / areia `#FBF8F1` | 15.41 | ✅ |
| Muted `#56655C` / areia `#FBF8F1` | 5.80 | ✅ |
| Folha `#1F6B4A` / areia `#FBF8F1` | 6.07 | ✅ |
| Branco / folha `#1F6B4A` | 6.44 | ✅ |
| Branco / terracota `#B84A1F` | 5.20 | ✅ |
| Terracota escura `#9C3B17` / areia | 6.49 | ✅ |
| Aviso `#7A5300` / `#FFF6DA` | 6.35 | ✅ |
| Perigo `#A12424` / `#FCECEA` | 6.56 | ✅ |
| Sucesso `#1B6B45` / `#E6F4EA` | 5.72 | ✅ |
| Tinta / folha clara `#DCEFE4` | 13.63 | ✅ |

## Regras de uso

- **Primário** só em ações principais e links; não usar como fundo de página.
- **Accent (terracota)** em no máximo 1–2 elementos por tela (ex.: alerta de compra aberta, prioridade alta).
- Situação sempre com **texto + cor** (Comprado/Não comprado/Sem marcação).
- Prioridades: alta = terracota escura; média = aviso; baixa = sucesso.
- Foco: contorno `--ink-900` com offset (funciona sobre areia, branco e verde).
- Não criar variações fora dos tokens; opacidades só para sombras/hover.

## Tema escuro

O app terá seletor **Automático / Claro / Escuro**. A preferência fica na sessão
(server-side, funciona sem JS) e o automático segue `prefers-color-scheme`.
No CSS, `:root[data-theme='dark']` e o bloco `@media (prefers-color-scheme: dark)`
para `:root:not([data-theme='light'])` trocam apenas os tokens semânticos; os
componentes não sabem qual tema está ativo.

### Tokens do tema escuro

| Token | Hex | Uso |
| --- | --- | --- |
| `--dark-bg` | `#0E1712` | fundo da página |
| `--dark-surface` | `#1B241E` | cards/superfícies |
| `--dark-surface-alt` | `#223028` | superfícies alternadas |
| `--dark-border` | `#34443A` | bordas/divisores |
| `--dark-text` | `#F2F0E9` | texto principal |
| `--dark-muted` | `#A9B5AC` | texto secundário |
| `--dark-primary` | `#6FC79B` | ações/links |
| `--dark-on-primary` | `#0C1F16` | texto sobre o primário |
| `--dark-accent` | `#E8895F` | accent |
| `--dark-success` | `#7BD3A4` | sucesso |
| `--dark-warning` | `#E3B341` | atenção |
| `--dark-danger` | `#F08A82` | erro/perigo |
| `--dark-focus` | `#F2F0E9` | contorno de foco |

### Contraste do tema escuro (validado)

| Par | Razão | AA normal (4.5) |
| --- | --- | --- |
| Texto `#F2F0E9` / fundo `#0E1712` | 16.01 | ✅ |
| Texto / superfície `#1B241E` | 13.98 | ✅ |
| Muted `#A9B5AC` / fundo | 8.60 | ✅ |
| Muted / superfície | 7.51 | ✅ |
| Primário `#6FC79B` / fundo | 8.97 | ✅ |
| Texto sobre primário `#0C1F16` | 8.44 | ✅ |
| Accent `#E8895F` / fundo | 7.11 | ✅ |
| Perigo `#F08A82` / `#2A1514` | 7.13 | ✅ |
| Aviso `#E3B341` / `#2A2410` | 7.94 | ✅ |
| Sucesso `#7BD3A4` / `#12251A` | 8.96 | ✅ |
| Texto / borda `#34443A` | 9.05 | ✅ |

### Regras do seletor

- `<html lang="pt-BR" data-theme="auto|light|dark">` sempre presente.
- `auto` (padrão) segue o sistema; `light`/`dark` forçam o tema.
- Preferência em `req.session.theme`, aplicada por um POST `/tema` com CSRF e
  redirecionamento interno. Sem JavaScript e sem cookie extra.
- `theme-color` do `<head>` acompanha o tema (duas metas com `media` no automático).
- O tema escuro não pode depender só de inversão: textos, bordas e estados têm
  tokens próprios.

## Fontes consultadas

- GEC Designs — *Fresh Food Market Color Palette* (referência de paleta de mercado).
- WebAIM Contrast Checker — validação dos pares (cálculo reproduzido em script local).
- Vercel Labs — *Web Interface Guidelines* (princípios de contraste e estados).

As cores são valores factuais; a combinação e os nomes dos tokens são uma adaptação
original deste projeto para o contexto de lista de mercado familiar.
