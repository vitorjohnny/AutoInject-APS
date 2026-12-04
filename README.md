# AutoInject APS

Front-end Angular 22 + PrimeNG 22 do **AutoInject APS** (MAKKO) — sistema de gestão de produção para injção plástica: cadastros, ordens de produção, planejamento com Gantt e apontamentos de chão de fábrica.

> Protótipo 100% front-end: dados fake com persistência em `localStorage`. Sem backend.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Angular 22 (`standalone`, `strict`, signals, lazy routes) |
| UI | PrimeNG 22 + primeicons 8 |
| Estilo | SCSS com design tokens `--makko-*` (`src/variable.scss`) |
| Testes | Vitest 4 + jsdom (zoneless) |
| Formatação | Prettier |

## Rodando

```bash
npm install
npm start          # http://localhost:4200
npm run build      # produção → dist/
npm test           # 46 testes (watch)
```

## Arquitetura

```
src/
├── variable.scss                 # tokens da marca (única fonte de cores)
├── styles.scss                   # estilos globais (reset, tabelas, layout)
├── environments/environment.ts    # flag de produção + licença PrimeUI
└── app/
    ├── app.ts|html|css           # shell: sidebar + router-outlet + palette
    ├── app.routes.ts             # rotas lazy com titles
    ├── app.config.ts             # providers (router, toast, confirm)
    ├── core/
    │   ├── models/               # interfaces e union types de domínio
    │   └── fake/                 # FakeCrudService + seeds por entidade
    ├── pages/                    # 10 módulos (list + form + specs)
    └── shared/
        ├── components/           # page-header, list-toolbar, table-state,
        │                         # status-tag, stat-strip, form-aside,
        │                         # navbar (rail + sino), command-palette
        ├── nav-commands.ts       # comandos e hotkeys da palette
        └── table-sort.ts         # helper de ordenação das listas
```

## Módulos

| Rota | Módulo |
| --- | --- |
| `/` | Home — 7 KPIs, atalhos e painel "Chão de fábrica" (LEDs por status de máquina) |
| `/usuarios` | Usuários (perfil Admin/Integrante) |
| `/clientes` | Clientes |
| `/produtos` | Produtos (vincula molde) |
| `/maquinas` | Máquinas de injção |
| `/moldes` | Moldes (cavidades, máquinas compatíveis) |
| `/parametros` | Parâmetros de produção (ciclo, temperatura, pressão) |
| `/ordens` | Ordens de produção (prioridade, prazo, status) |
| `/planejamentos` | Planejamentos + `/planejamentos/gantt` (timeline) |
| `/itens-planejamento` | Itens do planejamento (lotes/etapas) |
| `/apontamentos` | Apontamentos (produção, refugo, paradas) |

Cada módulo tem listagem (busca + filtro de status + ordenação + estado vazio/erro/loading) e formulário (create/edit com validação e breadcrumbs).

## Dados fake

`FakeCrudService` (base genérica em `core/fake/fake-crud.service.ts`):

- Signals + `localStorage` sob a chave `autoinject:<Service>`
- Latência artificial de ~300 ms (150 ms no `findById`)
- Seed inicial por entidade (`core/fake/*.fake.ts`)

Para zerar os dados: limpe as chaves `autoinject:*` no `localStorage` do navegador.

## Design system

- Tema escuro industrial premium via tokens `--makko-*` em `src/variable.scss` — **nunca** usar hex solto nos componentes
- Layout bento: frame arredondado, sidebar rail 64 px ↔ 240 px (toggle), drawer em telas < 960 px
- Breakpoints (espelhados em media queries): 960 px (sidebar→drawer), 640 px (forms em 1 coluna)
- Budgets de build: initial 500 kB (warn) / 1 MB (error); component style 8 kB (warn) / 16 kB (error)

## UX e acessibilidade

- **Command palette**: `Ctrl`/`Cmd` + `K` — busca fuzzy, navegação por setas, 22 comandos
- **Hotkeys sequenciais**: `g` + letra (ex.: `g h` home, `g o` ordens, `g m` máquinas)
- **Sino de notificações** na sidebar (planejamentos atrasados + OPs em produção/alta)
- **Ordenação** nas colunas das 10 listas (clique no `th`, `aria-sort`, ícone de estado)
- **OnPush** em shared, shell, listas, forms, home e Gantt
- Transições de rota (`route-in`), `title` em todas as rotas, `aria-label` com nome da entidade

## Testes

```bash
npm test
```

- 10 arquivos / 46 testes — invariantes: `app.spec` (`.sidebar__title` "AutoInject APS"), `home.spec` (7 `.kpi` + 8 `.shortcut`)
- Helper `settle(fixture, ms)` para assíncronos (zoneless + fakes com delay)
- Falhas intermitentes em `ordens-list` apenas em runs paralelos (corrida de `localStorage`) são conhecidas

## Ambiente

`src/environments/environment.ts` contém a chave Community PrimeUI (`primeuiLicense`). Em produção, substituir pela chave própria e ajustar `production: true`.

## Licença

Projeto privado MAKKO.
