<img width="800" height="300" alt="taskflow-logo-fundo-branco" src="https://github.com/user-attachments/assets/54455126-6bd9-4bc7-bd97-1b8871ea3010" />

# TaskFlow

Plataforma de gerenciamento de projetos estilo Kanban (inspirada no Jira), feita em **Angular 21**. Nasceu para eu aprender Angular na prática e também é uma peça do meu portfólio.

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-reactive-B7178C?logo=reactivex&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-FACC15)

## O que é

Depois de criar uma conta e entrar, a pessoa cria **projetos**. Cada projeto tem um **board** com três colunas (A fazer, Em andamento, Concluído), onde as **tarefas** são criadas, editadas, arrastadas entre colunas e removidas.

O back-end é simulado com **json-server** (uma API REST em cima do `db.json`). Isso deixa o foco no front-end: rotas protegidas, formulários reativos, estado com RxJS e componentes reutilizáveis.

## Funcionalidades

- Cadastro e login com formulários reativos e validações
- Autenticação simulada: o `AuthService` confere e-mail e senha no `db.json` e guarda um token de teste no `localStorage`
- Rotas protegidas com `authGuard` e interceptor HTTP que envia o token em toda requisição
- Layout com sidebar e breadcrumb nas telas logadas
- Projetos: listar, criar e deletar
- Board Kanban: criar, editar e deletar tarefas, e arrastar entre colunas (Angular CDK)
- Design System próprio: Button, Badge, Card, Modal e Logo
- Tema claro e escuro automático (`prefers-color-scheme`)
- Testes unitários com Vitest

## Como funciona

```mermaid
flowchart TD
    U([Usuária]) --> R{Router}
    R -->|"/login e /register"| A[Telas de autenticação]
    R -->|"rotas logadas"| G{authGuard}
    G -->|sem token| A
    G -->|com token| L["Layout: sidebar + breadcrumb"]
    L --> P[Projetos]
    L --> B[Board]
    A --> S
    P --> S["Services<br/>Auth, Project, Task"]
    B --> S
    S --> I[authInterceptor<br/>adiciona o token]
    I --> API[("json-server<br/>db.json")]
    S -. guarda a sessão .-> LS[(localStorage)]
    G -. lê o token .-> LS
```

**Em quatro passos**

1. O **Router** decide qual tela abrir. Login e cadastro são livres; o resto passa pelo `authGuard`.
2. O **guard** procura o token no `localStorage`. Sem token, manda para `/login`.
3. Com token, abre o **layout**, e a tela (Projetos ou Board) aparece dentro dele.
4. A tela pede os dados a um **service**. O `authInterceptor` anexa o token na requisição, e o **json-server** lê e grava no `db.json`.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Angular 21 (standalone components) |
| Linguagem | TypeScript |
| Reatividade | RxJS (`BehaviorSubject`, `tap`, `map`) |
| Drag and drop | Angular CDK |
| Estilo | SCSS + CSS custom properties |
| API simulada | json-server v1 |
| Testes | Vitest (padrão do `ng test` no Angular 21) |

## Estrutura de pastas

```text
src/app/
├── core/
│   ├── guards/         # authGuard
│   ├── interceptors/   # authInterceptor
│   ├── layout/         # main-layout, sidebar, breadcrumb
│   ├── models/         # User, Project, Task
│   └── services/       # AuthService, ProjectService, TaskService
├── shared/components/  # button, badge, card, modal, logo
└── features/
    ├── auth/           # login, register
    ├── projects/
    └── board/
```

## Como rodar

Pré-requisito: Node.js compatível com Angular 21.

```bash
git clone https://github.com/Firmino03/TaskFlow.git
cd TaskFlow
npm install

npm run api     # terminal 1: API em http://localhost:3000
npm start       # terminal 2: app em http://localhost:4200
```

Usuário de teste do `db.json`: `karol@taskflow.com` / `123456`.

A URL da API fica em `src/environments/`.

## Testes

```bash
npm test
```

Cobrem os services, o guard, o interceptor, o board, o layout (sidebar e breadcrumb) e o app.

## Decisões técnicas

- **BehaviorSubject em vez de NgRx:** o estado é pequeno, então a solução simples basta.
- **Sem biblioteca de UI:** um Design System próprio, para aprender e ter controle total.
- **CSS custom properties:** permitem trocar de tema em tempo de execução.
- **IDs como `string`:** o json-server v1 gera IDs em texto.
- **zone.js ativo:** o Angular 21 é zoneless por padrão, mas a tela só atualizava após cliques, então voltei com o zone.js.
- **Vitest em vez de Jest:** é o padrão do Angular 21 e não pede configuração extra.

## Roadmap

- [x] Autenticação, guard e interceptor
- [x] Design System e identidade visual
- [x] Projetos e board com drag and drop
- [x] Edição de tarefas
- [x] Layout com sidebar e breadcrumb
- [ ] Busca, filtro por prioridade e barra de progresso no board
- [ ] Tabs Quadro / Lista / Cronograma
- [ ] Docker

## Autora

**Karolayne Firmino**, desenvolvedora fullstack em formação.

[GitHub](https://github.com/Firmino03) · [LinkedIn](https://www.linkedin.com/in/karolayne-firmino) · karolaynefirmino27@gmail.com