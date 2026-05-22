# 🪙 Plataforma de Orçamento Pessoal e Controle Financeiro

Uma aplicação web moderna, responsiva e de alta performance desenvolvida para controle de finanças pessoais. Permite aos usuários gerenciar suas receitas, despesas, criar metas orçamentárias mensais por categoria e visualizar o progresso de seus gastos por meio de gráficos interativos, com segurança integrada a nível de banco de dados e alta precisão em cálculos monetários.

---

## 🏗️ Visão Geral do Sistema

O sistema resolve o desafio comum de gerenciar finanças pessoais de forma intuitiva e segura, garantindo:
1. **Precisão Financeira Estrita**: Lógica de cálculo monetário baseada em `Decimal.js` para mitigar problemas clássicos de ponto flutuante aritmético binário do JavaScript.
2. **Segurança Multicamadas**: Políticas nativas de **Row Level Security (RLS)** do PostgreSQL via Supabase, garantindo isolamento total de dados entre usuários diretamente na persistência.
3. **Salvaguarda de Exclusão Destrutiva**: Mecanismo de **Soft Delete** integrado. Itens de transação, orçamentos e categorias excluídos são preservados logicamente no banco de dados com a marcação `deleted_at`, ocultando-os de cálculos de saldo em tempo real sem perda irreversível do histórico.

---

## 🛠️ Stack Tecnológica

O projeto foi construído utilizando um ecossistema de ponta:

* **Core & Renderização**: [Next.js 16.2.6 (App Router)](https://nextjs.org/) utilizando [Turbopack](https://nextjs.org/docs/app/api-reference/turbopack) para compilações ultra-rápidas.
* **Lógica de Interface**: [React 19](https://react.dev/) com suporte a Client Components, Server Actions e Hooks.
* **Banco de Dados & Autenticação (BaaS)**: [Supabase](https://supabase.com/) (PostgreSQL + Supabase Auth + Supabase Storage + SSR integration).
* **Cálculos Financeiros**: [Decimal.js](https://mikemcl.github.io/decimal.js/) para precisão matemática absoluta.
* **Estilização & UX**: [TailwindCSS v4](https://tailwindcss.com/) com suporte a customização, transições suaves via [Framer Motion](https://www.framer.com/motion/) e biblioteca de ícones [Lucide React](https://lucide.dev/).
* **Validação de Dados**: [Zod](https://zod.dev/) para esquemas de validação rígidos em runtime e estáticos no TypeScript.
* **Gráficos**: [Recharts](https://recharts.org/) para visualização interativa do consumo por categoria.
* **Ferramental de Testes**: [Vitest](https://vitest.dev/) para testes unitários de regras de finanças e utilitários.
* **Linguagem**: [TypeScript 5](https://www.typescriptlang.org/) configurado em modo estrito para segurança de tipos.

---

## 📐 Arquitetura do Software

A aplicação adota uma **Arquitetura em Camadas Orientada a Eventos e Server Actions** (Layered Server Actions Architecture), dividida em:

1. **Camada de Apresentação (Presentation Layer)**:
   - Componentes visuais construídos sob o paradigma React Client/Server Components.
   - Formulários conectados diretamente a Server Actions nativas do Next.js via propriedade `action`, permitindo carregamento híbrido e revalidação de caminhos instantânea (`revalidatePath`).
2. **Camada de Lógica de Negócio e Serviços (Business Logic & Services)**:
   - Regras financeiras centralizadas em `src/lib/finance.ts`.
   - Gerenciamento de operações CRUD e fluxos por meio de Server Actions seguras em `src/lib/actions/`.
3. **Camada de Acesso a Dados e Sessão (Data Access & Session Layer)**:
   - Gerenciamento de cookies e sessão de usuário através do middleware do Supabase (`src/lib/supabase/middleware.ts`) que intercepta rotas de forma bidirecional.
4. **Camada de Persistência e Segurança (Persistence & RLS Layer)**:
   - Banco de dados PostgreSQL rodando no Supabase.
   - Toda a política de proteção de dados sensíveis e lógica de Soft Delete está ancorada nas políticas de RLS e triggers de banco de dados (`supabase/migrations/`).

---

## 🗺️ Fluxo de Rotas e Pastas

```
app-orcamento-pessoal/
├── .agents/                 # Arquivos de configurações e workflows locais
├── public/                  # Assets estáticos
├── supabase/                # Infraestrutura local do Supabase
│   └── migrations/          # Scripts SQL de schema e migração
└── src/
    ├── app/                 # Páginas e roteamento do Next.js (App Router)
    │   ├── (auth)/          # Grupo de rotas públicas de Autenticação
    │   │   ├── login/       # Rota: /login
    │   │   └── register/    # Rota: /register
    │   ├── (dashboard)/     # Grupo de rotas privadas protegidas por Middleware
    │   │   └── dashboard/   # Rota: /dashboard (Principal, Budgets, Transactions)
    │   │       ├── budgets/ # Rota: /dashboard/budgets
    │   │       └── transactions/
    │   ├── favicon.ico
    │   ├── globals.css      # Estilização global
    │   ├── layout.tsx       # Layout raiz do projeto
    │   └── page.tsx         # Rota raiz (Landing Page pública)
    ├── components/          # Componentes reutilizáveis do sistema
    │   ├── charts/          # Componentes de gráficos (CategoryChart)
    │   └── ui/              # Componentes de UI genéricos (base, card, dialog)
    └── lib/                 # Core lógico, conexões e utilitários
        ├── actions/         # Server Actions do Next.js (auth, budgets, transactions)
        ├── supabase/        # Inicialização do Supabase (client, server, middleware)
        ├── finance.ts       # Cálculos matemáticos decimais de saldo e orçamentos
        ├── finance.test.ts  # Testes de cobertura de negócio via Vitest
        └── utils.ts         # Formatação de locale (BRL, data pt-BR)
```

---

## 📊 Diagramas de Fluxo e Dados

### 1. Modelo de Entidade-Relacionamento (ERD)

Este diagrama representa o modelo de dados físico implementado no PostgreSQL no Supabase, detalhando chaves primárias, estrangeiras e restrições de integridade.

```mermaid
erDiagram
    users {
        uuid id PK "auth.users"
        string email
    }
    profiles {
        uuid id PK "auth.users(id) ON DELETE CASCADE"
        string full_name
        string avatar_url
        string currency "Padrão 'BRL'"
        timestamptz deleted_at "Soft Delete"
        timestamptz created_at
        timestamptz updated_at
    }
    categories {
        uuid id PK "gen_random_uuid()"
        uuid user_id FK "profiles(id) ON DELETE CASCADE"
        string name
        string color
        string icon
        string type "check: 'income' | 'expense'"
        timestamptz deleted_at "Soft Delete"
        timestamptz created_at
    }
    transactions {
        uuid id PK "gen_random_uuid()"
        uuid user_id FK "profiles(id) ON DELETE CASCADE"
        uuid category_id FK "categories(id) ON DELETE SET NULL"
        numeric amount "12,2 (Decimal)"
        string description
        string type "check: 'income' | 'expense'"
        date date
        timestamptz deleted_at "Soft Delete"
        timestamptz created_at
    }
    budgets {
        uuid id PK "gen_random_uuid()"
        uuid user_id FK "profiles(id) ON DELETE CASCADE"
        uuid category_id FK "categories(id) ON DELETE CASCADE"
        numeric amount_limit "12,2 (Decimal)"
        int month "check: 1 a 12"
        int year
        timestamptz deleted_at "Soft Delete"
        timestamptz created_at
    }

    users ||--|| profiles : "possui perfil"
    profiles ||--o{ categories : "cria"
    profiles ||--o{ transactions : "realiza"
    profiles ||--o{ budgets : "define"
    categories ||--o{ transactions : "classifica"
    categories ||--o{ budgets : "limita"
```

---

### 2. Diagrama de Fluxo de Dados e Segurança

Representa a interação em alto nível entre a interface de usuário (Client Components), o controle de sessões (Next.js Middleware), a camada de processamento seguro (Server Actions) e a persistência (Supabase Postgres com RLS ativo).

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuário (Navegador)
    participant Page as React Client Component
    participant Middleware as Next.js Middleware
    participant ServerAction as Server Action (Node.js)
    participant Supabase as Supabase BaaS (Auth / Postgres)

    User->>Page: Acessa rota privada (/dashboard)
    Page->>Middleware: Intercepta a requisição
    Middleware->>Supabase: Valida Token JWT da Sessão (cookies)
    alt Sessão ativa e válida
        Supabase-->>Middleware: Retorna Usuário Válido
        Middleware-->>Page: Renderiza página com segurança
    else Sessão inválida/inexistente
        Supabase-->>Middleware: Usuário não autenticado
        Middleware-->>Page: Redireciona para /login
    end

    User->>Page: Adiciona Transação (Salvar)
    Page->>ServerAction: Envia dados do Formulário (formData)
    ServerAction->>ServerAction: Valida regras e tipagem (Zod + Decimal.js)
    ServerAction->>Supabase: Insere registro no banco
    Note over Supabase: O RLS do PostgreSQL valida se o user_id do registro coincide com o auth.uid() da sessão
    alt RLS Autorizado
        Supabase-->>ServerAction: Salva dados com sucesso
        ServerAction->>Page: Aciona revalidatePath e re-renderiza UI atualizada
    else RLS Negado (Tentativa de Injeção)
        Supabase-->>ServerAction: Erro 403 (Permissão Negada)
        ServerAction-->>Page: Exibe mensagem de erro na UI
    end
```

---

## 🚀 Guia de Execução do Ambiente

Siga as etapas abaixo para configurar o seu ambiente de desenvolvimento local:

### Pré-requisitos
* Node.js v18 ou superior instalado
* CLI do Supabase instalada (opcional, para rodar local) ou uma conta no Supabase Cloud.

### 1. Configurando Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz do projeto (use o `.env.local.example` como base) e preencha as variáveis de ambiente com os dados do seu projeto Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=seu_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_supabase
```

### 2. Executando as Migrações do Banco de Dados
Se estiver utilizando a infraestrutura remota do Supabase Cloud, copie o conteúdo dos scripts contidos na pasta `supabase/migrations/` e execute-os na aba **SQL Editor** do painel do Supabase, na seguinte ordem:
1. `initial_schema.sql` (Criação de tabelas, RLS e triggers de primeiro login)
2. `20240515_add_soft_delete.sql` (Migração para ativação do Soft Delete e atualização de políticas de RLS)

### 3. Instalando Dependências
Na pasta raiz do projeto, instale os pacotes necessários:
```bash
npm install
```

### 4. Executando em Desenvolvimento
Para iniciar o servidor Next.js de desenvolvimento com Turbopack habilitado:
```bash
npm run dev
```
O projeto estará rodando localmente em `http://localhost:3000`.

### 5. Executando Testes Unitários
Para executar a suíte de testes do Vitest e validar as funções de cálculo monetário:
```bash
npx vitest run
```

### 6. Compilação e Build de Produção
Para testar a compilação do TypeScript e gerar o pacote otimizado de produção do Next.js:
```bash
npm run build
```
