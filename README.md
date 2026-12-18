<img width="800" height="300" alt="taskflow-logo-fundo-branco" src="https://github.com/user-attachments/assets/54455126-6bd9-4bc7-bd97-1b8871ea3010" />

# TaskFlow

Plataforma de gerenciamento de projetos estilo Kanban (inspirada no Jira), construída em **Angular 21**. O projeto nasceu para eu aprender Angular na prática e também funciona como peça de portfólio.

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-reactive-B7178C?logo=reactivex&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-FACC15)

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Funcionalidades](#funcionalidades)
3. [Stack](#stack)
4. [Arquitetura (por debaixo dos panos)](#arquitetura-por-debaixo-dos-panos)
5. [Diagramas UML](#diagramas-uml)
6. [Estrutura de pastas](#estrutura-de-pastas)
7. [Design System e identidade visual](#design-system-e-identidade-visual)
8. [Como rodar](#como-rodar)
9. [Testes](#testes)
10. [Decisões técnicas](#decisões-técnicas)
11. [Roadmap](#roadmap)
12. [Autora](#autora)

---

## Visão geral

O TaskFlow permite que a pessoa usuária crie uma conta, faça login e gerencie **projetos**. Cada projeto tem um **board** com três colunas (A fazer, Em andamento, Concluído), onde as **tarefas** são criadas, filtradas e acompanhadas.

O back-end é simulado com **json-server** (API REST em cima de um `db.json`), o que permite focar no front-end: autenticação com JWT, guards, interceptors, formulários reativos, estado com RxJS e componentes reutilizáveis.

---

## Funcionalidades

**Já implementado**

- Cadastro e login com formulários reativos e validações
- Autenticação com JWT (`AuthService`, `authGuard`, interceptor HTTP)
- Rotas protegidas e logout
- Listagem de projetos (`ProjectsComponent`) e `ProjectService` com CRUD completo
- Board em `board/:id` com colunas A fazer / Em andamento / Concluído
- Modal "Nova tarefa" (título, descrição e prioridade)
- Busca de tarefas (atalho `Ctrl+K`), filtro por prioridade e barra de progresso
- Design System próprio (Button, Badge, Card, Modal) com CSS custom properties
- Modo escuro via `prefers-color-scheme`
- 36 testes unitários com Vitest

**Em andamento / planejado**

- Edição de tarefa reaproveitando o `ModalComponent` (modo criar/editar)
- Layout do mockup: sidebar e cabeçalho com breadcrumb
- Docker
- Validação ponta a ponta de criar, mover e deletar tarefa persistindo no `db.json`

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Angular 21 (standalone components) |
| Linguagem | TypeScript |
| Reatividade | RxJS (`BehaviorSubject`, `tap`, `map`) |
| Estilo | SCSS + CSS custom properties |
| API simulada | json-server v1 (`db.json`) |
| Autenticação | JWT + `localStorage` |
| Testes | Vitest (padrão do `ng test` no Angular 21) |
| Versionamento | Git / GitHub |
| Containerização | Docker (planejado) |

---

## Arquitetura (por debaixo dos panos)

A aplicação segue uma organização em três blocos: `core` (serviços singleton, guards e interceptors), `shared` (Design System e componentes reutilizáveis) e `features` (telas de negócio).

```mermaid
flowchart LR
    subgraph Browser["Navegador"]
        direction TB
        R["Router"] --> G["authGuard"]
        G --> F["Features<br/>Login, Register, Projects, Board"]
        F --> S["Services<br/>AuthService, ProjectService, TaskService"]
        F --> UI["Shared UI<br/>Button, Badge, Card, Modal"]
        S --> I["authInterceptor<br/>injeta Authorization: Bearer"]
        S <--> LS[("localStorage<br/>token + usuário")]
    end

    I -->|HTTP| API["json-server<br/>REST API"]
    API <--> DB[("db.json")]
```

**Fluxo resumido**

1. O `Router` recebe a navegação e o `authGuard` verifica se existe sessão válida.
2. A tela (feature) chama o service correspondente.
3. O service usa o `HttpClient`; o `authInterceptor` adiciona o cabeçalho `Authorization` em toda requisição.
4. O json-server lê e grava no `db.json` e devolve JSON.
5. O service entrega o resultado como `Observable`, e o componente renderiza.

---

## Diagramas UML

> Os diagramas usam [Mermaid](https://mermaid.js.org/), que o GitHub renderiza automaticamente.
> Eles descrevem a arquitetura-alvo; os campos dos modelos são os principais e podem variar um pouco no código.

### 1. Diagrama de classes (domínio e serviços)

```mermaid
classDiagram
    direction LR

    class User {
        +string id
        +string name
        +string email
    }

    class Project {
        +string id
        +string name
        +string description
        +string ownerId
    }

    class Task {
        +string id
        +string projectId
        +string title
        +string description
        +Priority priority
        +TaskStatus status
    }

    class Priority {
        <<enumeration>>
        low
        medium
        high
    }

    class TaskStatus {
        <<enumeration>>
        todo
        doing
        done
    }

    class AuthService {
        -BehaviorSubject currentUser$
        +login(email, password) Observable
        +register(data) Observable
        +logout() void
        +getToken() string
        +isLoggedIn() boolean
    }

    class ProjectService {
        +getAll() Observable
        +getById(id) Observable
        +create(project) Observable
        +update(id, project) Observable
        +delete(id) Observable
    }

    class TaskService {
        +getByProject(projectId) Observable
        +create(task) Observable
        +update(id, task) Observable
        +delete(id) Observable
    }

    class BoardComponent {
        +tasks Task[]
        +searchTerm string
        +priorityFilter Priority
        +progress number
        +openCreateModal() void
        +moveTask(task, status) void
    }

    class ProjectsComponent {
        +projects Project[]
        +logout() void
    }

    class ModalComponent {
        +open boolean
        +close() void
    }

    User "1" --> "*" Project : possui
    Project "1" --> "*" Task : contém
    Task --> Priority
    Task --> TaskStatus

    AuthService ..> User : gerencia sessão
    ProjectService ..> Project
    TaskService ..> Task

    ProjectsComponent --> ProjectService : usa
    ProjectsComponent --> AuthService : usa
    BoardComponent --> TaskService : usa
    BoardComponent --> ModalComponent : abre
```

### 2. Diagrama de sequência: login e rota protegida

```mermaid
sequenceDiagram
    actor U as Usuária
    participant L as LoginComponent
    participant A as AuthService
    participant H as HttpClient + authInterceptor
    participant API as json-server
    participant LS as localStorage
    participant R as Router + authGuard

    U->>L: preenche e envia o formulário
    L->>A: login(email, password)
    A->>H: POST /login
    H->>API: requisição
    API-->>H: 200 + token JWT + usuário
    H-->>A: resposta
    A->>LS: salva token e usuário
    A->>A: currentUser$.next(usuário)
    A-->>L: sucesso
    L->>R: navigate("/projects")
    R->>A: isLoggedIn()?
    A-->>R: true
    R-->>U: libera a rota protegida
```

### 3. Diagrama de sequência: criar tarefa no board

```mermaid
sequenceDiagram
    actor U as Usuária
    participant B as BoardComponent
    participant M as ModalComponent
    participant T as TaskService
    participant I as authInterceptor
    participant API as json-server
    participant DB as db.json

    U->>B: clica em "Nova tarefa"
    B->>M: abre modal
    U->>M: título, descrição, prioridade
    M-->>B: submit(dados)
    B->>T: create(task com projectId)
    T->>I: POST /tasks
    I->>API: adiciona Authorization: Bearer token
    API->>DB: grava tarefa
    DB-->>API: id gerado (string)
    API-->>T: 201 + tarefa
    T-->>B: Observable emite a tarefa
    B->>B: atualiza lista, progresso e filtros
    B-->>U: card aparece na coluna A fazer
```

### 4. Diagrama de estados: ciclo de vida da tarefa

```mermaid
stateDiagram-v2
    [*] --> AFazer : criar tarefa
    AFazer --> EmAndamento : iniciar
    EmAndamento --> Concluido : finalizar
    EmAndamento --> AFazer : devolver
    Concluido --> EmAndamento : reabrir
    AFazer --> [*] : excluir
    EmAndamento --> [*] : excluir
    Concluido --> [*] : excluir

    state "A fazer" as AFazer
    state "Em andamento" as EmAndamento
    state "Concluído" as Concluido
```

### 5. Diagrama de componentes (rotas e telas)

```mermaid
flowchart TD
    APP["App (root)"] --> ROUTER{"Router"}

    ROUTER -->|"/login"| LOGIN["LoginComponent"]
    ROUTER -->|"/register"| REG["RegisterComponent"]
    ROUTER -->|"/projects<br/>(authGuard)"| PROJ["ProjectsComponent"]
    ROUTER -->|"/board/:id<br/>(authGuard)"| BOARD["BoardComponent"]

    BOARD --> COL["Colunas<br/>A fazer, Em andamento, Concluído"]
    BOARD --> SEARCH["Busca Ctrl+K"]
    BOARD --> FILTER["Filtro de prioridade"]
    BOARD --> PROG["Barra de progresso"]
    BOARD --> MODAL["ModalComponent<br/>criar / editar tarefa"]

    COL --> CARD["CardComponent"]
    CARD --> BADGE["BadgeComponent<br/>prioridade"]
    MODAL --> BTN["ButtonComponent"]
    PROJ --> CARD
```

### 6. Diagrama entidade-relacionamento (`db.json`)

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : possui
    PROJECTS ||--o{ TASKS : contem

    USERS {
        string id PK
        string name
        string email
        string password
    }
    PROJECTS {
        string id PK
        string name
        string description
        string ownerId FK
    }
    TASKS {
        string id PK
        string projectId FK
        string title
        string description
        string priority
        string status
    }
```

---

## Estrutura de pastas

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/          # authGuard (CanActivateFn)
│   │   ├── interceptors/    # authInterceptor (JWT)
│   │   ├── models/          # User, Project, Task
│   │   └── services/        # AuthService, ProjectService, TaskService
│   ├── shared/
│   │   └── components/      # Button, Badge, Card, Modal
│   ├── features/
│   │   ├── auth/            # login e register
│   │   ├── projects/        # listagem de projetos
│   │   └── board/           # board Kanban
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/            # URL da API por ambiente
└── styles/                  # tokens, tema claro/escuro
db.json                      # banco do json-server
```

> Ajuste os nomes das subpastas conforme o repositório, caso estejam diferentes.

---

## Design System e identidade visual

Componentes reutilizáveis: `ButtonComponent`, `BadgeComponent`, `CardComponent` e `ModalComponent`, todos estilizados com CSS custom properties.

| Token | Cor | Uso |
| --- | --- | --- |
| Azul | `#2563EB` | Ação principal, links |
| Amarelo | `#FACC15` | Destaque, coluna Em andamento |
| Preto-azulado | `#0F172A` | Texto e fundo escuro |

O modo escuro é aplicado automaticamente via `prefers-color-scheme`.

---

## Como rodar

**Pré-requisitos:** Node.js (versão compatível com Angular 21) e npm.

```bash
# 1. Clonar o repositório
git clone https://github.com/Firmino03/TaskFlow.git
cd TaskFlow

# 2. Instalar dependências
npm install

# 3. Subir a API simulada (porta padrão 3000)
npx json-server db.json

# 4. Em outro terminal, subir o front-end
ng serve
```

Abra `http://localhost:4200`.

A URL da API fica em `src/environments/`. Se mudar a porta do json-server, atualize lá.

---

## Testes

O projeto usa **Vitest**, o executor padrão do `ng test` no Angular 21.

```bash
ng test
```

Cobertura atual (36 testes): `TaskService`, `ProjectService`, `AuthService`, `authGuard`, `authInterceptor` e `BoardComponent`.

---

## Decisões técnicas

- **Standalone components:** sem NgModules, menos boilerplate e padrão atual do Angular.
- **json-server no lugar de um back-end real:** foco total no front-end, com API REST fiel o bastante para treinar HTTP, interceptors e guards.
- **IDs como `string`:** o json-server v1 gera IDs em string (alguns começam com hífen), então `Task`, `Project` e `User` tratam `id` e `projectId` como string.
- **zone.js reativado:** o Angular 21 é zoneless por padrão, mas a tela só atualizava após cliques. Voltei com o polyfill no `angular.json` e `provideZoneChangeDetection`.
- **Vitest em vez de Jest:** é o padrão do Angular 21 e funciona sem configuração extra.
- **Environments:** URLs da API ficam em arquivos de ambiente, nunca hardcoded nos services.

---

## Roadmap

- [x] Estrutura `core/shared/features`
- [x] Design System e identidade visual
- [x] Autenticação (login, registro, guard, interceptor JWT)
- [x] Projetos com CRUD
- [x] Board com criação de tarefas, busca, filtro e progresso
- [x] Testes unitários (Vitest)
- [ ] Edição de tarefa (modal em modo criar/editar)
- [ ] Layout do mockup (sidebar, breadcrumb, tabs Quadro / Lista / Cronograma)
- [ ] Mover tarefas entre colunas com drag and drop
- [ ] Docker
- [ ] Validação ponta a ponta no `db.json`

---

## Autora

**Karolayne Firmino**, desenvolvedora fullstack em formação.

- GitHub: [Firmino03](https://github.com/Firmino03)
- LinkedIn: [karolayne-firmino](https://www.linkedin.com/in/karolayne-firmino)
- E-mail: karolaynefirmino27@gmail.com