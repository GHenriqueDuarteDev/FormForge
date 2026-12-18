# 📐 Blueprint de Arquitetura: Plataforma de Gestão de Fichas de Inscrição & Landing Pages Dinâmicas

> **Contexto do Projeto:** Aplicação Full-Stack SaaS desenvolvida como **projeto de portfólio de alto nível**, demonstrando domínio avançado em arquitetura escalável, modelagem de dados híbrida (relacional + JSON), performance com cache e separação limpa de responsabilidades.

---

## 1. Visão Geral & Decisões Arquiteturais (ADRs)

Antes de escrever a primeira linha de código, definimos aqui as respostas definitivas para os dilemas arquiteturais levantados no planejamento:

### 1.1. Renderização das Landing Pages: Nuxt Interno vs. Astro Externo

- **Decisão:** **Renderização Interna no próprio Nuxt** (via uma Layer dedicada e isolada para visualização pública, ex: `layers/public-viewer`).
- **Por que não Astro separado?** Para um projeto de portfólio e até mesmo em produção inicial, manter dois repositórios/serviços (Nuxt + Astro) dobra a complexidade de deploy no Render, exige comunicação via rede/API entre serviços (adicionando latência) e duplica regras de validação de formulários. O Nuxt possui SSR (Server-Side Rendering) nativo com **Nitro** e suporte nativo a **Route Rules / SWR (Stale-While-Revalidate)**, entregando performance quase idêntica a sites estáticos após o primeiro hit no cache.
- **Subdomínios / Wildcards vs. Path-based Routing (Simulação de Portfólio):**
  - **Em Produção Real:** Utilizaríamos Wildcard DNS (`*.seudominio.com.br`) no Render. Um middleware no Nitro leria o header `Host`, extrairia o subdomínio (`curso-ti.seudominio.com.br` $\rightarrow$ `curso-ti`) e injetaria o tenant no contexto da requisição (`event.context.tenant`).
  - **Abstração para Portfólio:** Como o Render gratuito/padrão exige domínio customizado pago para Wildcards SSL, utilizaremos **Path-Based Routing** (`/p/[slug]`), **mas** construiremos o código preparado para multitenancy. Criaremos um `tenantResolver.ts` no middleware do servidor que tenta ler o subdomínio primeiro; se não existir (ambiente `.onrender.com` ou `localhost`), ele faz fallback transparente para o parâmetro `[slug]` da URL. Isso demonstra o conhecimento técnico sem exigir gastos financeiros com domínios.

### 1.2. Dockerização vs. Build Nativo no Render

- **Decisão:** **Build Nativo com PNPM no Render** (sem Docker em produção), mantendo um `docker-compose.yml` **apenas localmente** para subir o banco de dados MySQL rapidamente durante o desenvolvimento.
- **Justificativa:** O Render possui suporte nativo excelente para Node.js + PNPM. Dockerizar o Nuxt no Render aumenta o tempo de build (cold builds) e exige gerenciamento manual de camadas de cache de pacotes. O `docker-compose.yml` local garante que qualquer recrutador ou desenvolvedor rode o MySQL com um comando (`docker compose up -d`).

### 1.3. O Grande Desafio: Formulários Dinâmicos, Validação & Metrificação

Como armazenar, validar e gerar métricas de respostas quando cada curso/evento exige campos completamente diferentes?

- **Modelagem Híbrida no MySQL (Relacional + JSON):**
  - **Metadados fixos (Colunas Relacionais):** ID, `landing_page_id`, `offer_id` (curso/evento), `created_at`, `ip_hash`, `user_agent`. Isso permite consultas ultrarrápidas de volume, conversão por período e funil.
  - **Respostas dinâmicas (Coluna** `JSON` **no MySQL 8+):** As respostas do formulário são salvas como um objeto JSON chave-valor onde a chave é o `field_id` imutável do snapshot (ex: `{"fld_9a8b": "João Silva", "fld_1c2d": "123.456.789-00"}`).
- **Validação Dinâmica (Substituindo Zod fixo):**
  - Como os campos são criados pelo usuário, não há um schema Zod estático pré-compilado.
  - **Solução:** Criamos um **Motor de Regras Declarativas** salvo em JSON na definição do campo. No momento da renderização (front-end) e da submissão (back-end), uma função utilitária (`buildDynamicZodSchema(fieldsSnapshot)`) constrói um `z.object(...)` **em tempo de execução (runtime)** iterando sobre os campos configurados (aplicando `.min()`, `.max()`, `.email()`, `.regex(new RegExp(field.pattern))` e `.optional()` dinamicamente). Assim, você mantém 100% do poder do **VeeValidate + Zod** no front e da validação segura no back!
- **Metrificação & Exportação (CSV / TXT):**
  - **Métricas Gerais (Independentes de campos):** Visualizações únicas da página (Page Views), Total de Inscritos, Taxa de Conversão ($\frac{\text{Inscritos}}{\text{Views}} \times 100$), Inscrições por dia e Distribuição por Curso/Evento dentro daquela Landing Page.
  - **Métricas por Campo (Analytics Inteligente):** Para campos do tipo `select`, `radio` ou `checkbox` criados pelo usuário (ex: "Turno preferido", "Escolaridade"), o sistema agrupa os valores do JSON e gera gráficos de distribuição automaticamente.
  - **Exportação Dinâmica (CSV/TXT):** O backend lê o `form_snapshot` daquele curso, extrai os `labels` (títulos das perguntas) como cabeçalhos das colunas do CSV, e mapeia cada inscrição cruzando o `field_id` do JSON com a coluna correspondente. Se uma pergunta foi adicionada depois, o exportador preenche `N/A` nas inscrições antigas sem quebrar a estrutura tabular.

### 1.4. Estratégia de Snapshots (Imutabilidade)

- Quando o administrador clica em **"Publicar"** (ou "Publicar Alterações"), o sistema serializa todo o estado atual da Landing Page (cores, textos, ~~imagens~~ _(pós-MVP)_, lista de cursos/eventos e a estrutura completa dos formulários personalizados de cada curso) em um registro na tabela `landing_page_snapshots` com um número de versão (`v1`, `v2`, etc.).
- A página pública **nunca** lê as tabelas de rascunho/edição. Ela lê exclusivamente o `snapshot` ativo. Se o admin editar o título ou apagar uma pergunta no painel, a página no ar permanece intacta até que ele clique em "Publicar Nova Versão". Além disso, toda inscrição salva o `snapshot_id` utilizado no momento do cadastro, garantindo rastreabilidade histórica perfeita.
- **MVP — edição de conteúdo:** `description` é editável no builder via textarea (quebras de linha `\n` preservadas no payload). Formulários de cada oferta são editados via `PATCH /api/landing-pages/:id/offers/:offerId` (`formFieldsSchema`).

### 1.5. Estratégia de Cache Inteligente (Alta Concorrência sem Filas Complexas)

> **MVP (fase atual):** `GET /api/public/[slug]` lê o snapshot ativo direto do MySQL — **sem cache e sem registro de views**. Cache-Aside, invalidação no publish e flush de views ficam para fase posterior.

Para suportar picos de dezenas/centenas de acessos e submissões simultâneas sem sobrecarregar o MySQL no plano enxuto do Render _(pós-MVP)_:

1. **Leitura da Landing Page (GET):** Uso do **Nitro Storage (Unstorage)** em memória (ou Redis gratuito via Upstash, se desejado) com padrão _Cache-Aside_. Quando a página `/p/[slug]` é acessada, o Nitro busca o JSON do snapshot ativo no cache (`snapshot:slug`). Se existir (HIT), responde em `< 5ms` sem tocar no MySQL. Quando o admin publica uma nova versão ou despublica a página, o service invalida explicitamente a chave `snapshot:slug`.
2. **Contagem de Visualizações (Page Views):** Em vez de executar um `UPDATE landing_pages SET views = views + 1` no MySQL a cada F5 (o que causaria _row-level locking_ no banco), incrementamos um contador atômico em memória no Nitro Storage (`views:snapshot_id`) e usamos um **Nitro Scheduled Task** (cron interno a cada 60 segundos) para fazer o _flush_ (despejo em lote) das visualizações acumuladas para o MySQL de uma única vez.
3. **Submissão de Inscrições (POST):** Operação de `INSERT` direto no MySQL (que é extremamente rápido em tabelas InnoDB sem excesso de índices no campo JSON), protegido por **Rate Limiting** em memória por IP para evitar spam/bots.

---

## 2. Stack Tecnológica Definitiva

- **Core Framework:** Nuxt 3 (Full-Stack: Vue 3 + Nitro Server)
- **Gerenciador de Pacotes:** PNPM
- **Linguagem:** TypeScript (Strict Mode ativado)
- **Estilização & UI:** Tailwind CSS + Shadcn-vue + Lucide Icons (`lucide-vue-next`)
- **Formulários & Validação:** VeeValidate + `@vee-validate/zod` + Zod (Estático para Admin, Dinâmico em Runtime para Landing Pages)
- **Banco de Dados & ORM:** MySQL 8.0 + Drizzle ORM (`drizzle-orm/mysql2` + `drizzle-kit`)
- **Autenticação:** Sessão Stateless ou Stateful via Cookies `HttpOnly`, `Secure`, `SameSite=Lax` + Hashing de senhas com `argon2`
- **Qualidade & Linting:** `@nuxt/eslint` (ESLint Flat Config)
- **Suíte de Testes:** Vitest + `@nuxt/test-utils` (Unitários e Componentes) + Playwright (End-to-End)

---

## 3. Arquitetura de Diretórios (Nuxt Layers + Semi-MVC)

A estrutura abaixo une a modularidade de **Nuxt Layers** no front-end com a clareza de responsabilidades do **Semi-MVC** no back-end Nitro:

```text
root/
├── .github/
│   └── workflows/
│       └── ci.yml                  # Pipeline de Lint, Typecheck e Testes
├── docker-compose.yml              # MySQL 8.0 local para desenvolvimento
├── drizzle.config.ts               # Configuração do Drizzle Kit (migrations/studio)
├── nuxt.config.ts                  # Configuração raiz registrando todas as Layers
├── package.json
├── pnpm-workspace.yaml             # Opcional, caso queira tratar layers como workspaces
├── vitest.config.ts                # Configuração de testes unitários e Nuxt
├── playwright.config.ts            # Configuração de testes E2E
│
├── layers/                         # 🧩 FRONT-END MODULAR (NUXT LAYERS)
│   ├── base/                       # Design System, Shadcn UI, Layouts base e Composables globais
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── ui/             # Componentes gerados pelo Shadcn-vue (Button, Input, Dialog...)
│   │   │   ├── layouts/
│   │   │   │   ├── dashboard.vue   # Layout autenticado com Sidebar
│   │   │   │   └── auth.vue        # Layout centralizado para Login/Registro
│   │   │   └── utils/
│   │   │       └── cn.ts           # Helper tailwind-merge + clsx
│   │   └── nuxt.config.ts
│   │
│   ├── auth/                       # Módulo de Autenticação (Login, Recuperação)
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   └── login.vue
│   │   │   ├── components/
│   │   │   │   └── LoginForm.vue
│   │   │   └── utils/
│   │   │       └── auth.helpers.ts
│   │   └── nuxt.config.ts
│   │
│   ├── dashboard/                  # Visão Geral, Listagem de Fichas/LPs e Métricas Globais
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   └── index.vue       # Rota '/' (Painel principal)
│   │   │   ├── components/
│   │   │   │   ├── LandingPageCard.vue
│   │   │   │   ├── CreateLandingModal.vue
│   │   │   │   └── GlobalKpiCards.vue
│   │   │   └── utils/
│   │   │       └── formatters.ts
│   │   └── nuxt.config.ts
│   │
│   ├── builder/                    # Editor da Landing Page, Cursos/Eventos e Form Builder Dinâmico
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   └── editor/
│   │   │   │       └── [id].vue    # Rota '/editor/:id'
│   │   │   ├── components/
│   │   │   │   ├── GeneralSettingsTab.vue   # Título, slug, description (textarea), cores; imagens/S3 = pós-MVP
│   │   │   │   ├── OffersManagerTab.vue     # CRUD de Cursos/Eventos dentro da LP
│   │   │   │   ├── FormBuilderDrawer.vue    # Construtor visual de perguntas dinâmicas
│   │   │   │   └── PublishSnapshotBar.vue   # Barra fixa de status (Rascunho/Publicado) e Snapshot
│   │   │   └── utils/
│   │   │       └── formBuilder.defaults.ts
│   │   └── nuxt.config.ts
│   │
│   ├── analytics/                  # Análise de Desempenho por LP, Tabela de Inscritos e Exportação
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   └── analytics/
│   │   │   │       └── [id].vue    # Rota '/analytics/:id'
│   │   │   ├── components/
│   │   │   │   ├── FunnelMetrics.vue
│   │   │   │   ├── DynamicSubmissionsTable.vue # Tabela que adapta colunas conforme o snapshot
│   │   │   │   └── ExportButton.vue            # Download CSV / TXT
│   │   │   └── utils/
│   │   │       └── chartConfig.ts
│   │   └── nuxt.config.ts
│   │
│   └── public-viewer/              # Renderizador Público das Fichas de Inscrição (Landing Pages)
│       ├── app/
│       │   ├── pages/
│       │   │   └── p/
│       │   │       └── [slug].vue  # Rota pública '/p/:slug' (ou subdomínio via rewrite)
│       │   ├── components/
│       │   │   ├── PublicHero.vue
│       │   │   ├── OfferCardList.vue
│       │   │   └── DynamicEnrollmentModal.vue # Renderiza inputs dinamicamente + Zod runtime
│       │   └── utils/
│       │       └── themeInjector.ts # Injeta CSS variables da paleta escolhida no snapshot
│       └── nuxt.config.ts
│
├── server/                         # ⚙️ BACK-END SEMI-MVC (NITRO)
│   ├── api/                        # CONTROLLERS (Recebem HTTP, validam input com Zod, chamam Services)
│   │   ├── auth/
│   │   │   ├── login.post.ts
│   │   │   ├── logout.post.ts
│   │   │   └── me.get.ts
│   │   ├── landing-pages/
│   │   │   ├── index.get.ts        # Lista LPs do usuário
│   │   │   ├── index.post.ts       # Cria rascunho de LP
│   │   │   └── [id]/
│   │   │       ├── index.get.ts    # Detalhes para edição
│   │   │       ├── index.put.ts    # Atualiza dados gerais
│   │   │       ├── publish.post.ts # Gera SNAPSHOT imutável e limpa cache
│   │   │       ├── unpublish.post.ts # Tira do ar e limpa cache
│   │   │       ├── offers.post.ts  # Adiciona curso/evento e seu form dinâmico
│   │   │       ├── offers/[offerId].patch.ts  # Atualiza oferta + formFieldsSchema
│   │   │       └── analytics.get.ts # Retorna métricas + inscritos
│   │   │       └── export.get.ts   # Gera stream CSV ou TXT
│   │   └── public/
│   │       ├── [slug].get.ts       # Snapshot ativo (MVP: sem cache, sem views)
│   │       └── enroll.post.ts      # Valida respostas dinâmicas via Zod runtime e salva inscrição
│   │
│   ├── middleware/                 # INTERCEPTADORES DE REQUISIÇÃO
│   │   ├── 01.tenantResolver.ts    # Extrai subdomínio (wildcard) ou slug da URL
│   │   ├── 02.authGuard.ts         # Verifica cookie HttpOnly nas rotas /api/landing-pages/**
│   │   └── 03.rateLimiter.ts       # Protege /api/public/enroll contra flood
│   │
│   ├── services/                   # CAMADA DE NEGÓCIO (Regras, Snapshots, Cache, CSV)
│   │   ├── auth.service.ts
│   │   ├── landingPage.service.ts
│   │   ├── snapshot.service.ts     # Lógica de congelamento de dados e versionamento
│   │   ├── cache.service.ts        # Abstração do Nitro Storage (HIT/MISS/Invalidate)
│   │   ├── analytics.service.ts    # Agregação de métricas e geração de CSV/TXT
│   │   └── enrollment.service.ts   # Orquestra validação dinâmica e persistência
│   │
│   ├── repositories/               # CAMADA DE DADOS (Queries isoladas com Drizzle ORM)
│   │   ├── user.repository.ts
│   │   ├── landingPage.repository.ts
│   │   ├── offer.repository.ts
│   │   ├── snapshot.repository.ts
│   │   └── submission.repository.ts
│   │
│   ├── database/                   # INFRAESTRUTURA DE BANCO DE DADOS
│   │   ├── index.ts                # Pool de conexão MySQL2 + instância Drizzle
│   │   ├── schema.ts               # Definição das tabelas e relações Drizzle
│   │   ├── migrations/             # Arquivos SQL gerados pelo drizzle-kit
│   │   └── seed.ts                 # Script para popular usuário admin e LP de demonstração
│   │
│   ├── tasks/                      # NITRO SCHEDULED TASKS (Cron jobs leves)
│   │   └── flushViews.ts           # Despeja contadores de views da memória para o MySQL a cada 1m
│   │
│   └── utils/                      # Utilitários exclusivos do servidor
│       └── session.ts              # Assinatura/verificação de token de sessão e Argon2
│
├── shared/                         # 🔄 CÓDIGO ISOMÓRFICO (Compartilhado entre Front e Back)
│   ├── schemas/                    # Schemas Zod estáticos e gerador de schema dinâmico
│   │   ├── auth.schema.ts
│   │   ├── landingPage.schema.ts
│   │   ├── fieldDefinition.schema.ts
│   │   └── dynamicForm.builder.ts  # ⭐ Função que constrói Zod em runtime a partir dos campos!
│   ├── types/                      # Interfaces TypeScript (SnapshotPayload, FormField, etc.)
│   │   ├── snapshot.types.ts
│   │   └── analytics.types.ts
│   └── constants/
│       └── fieldTypes.ts           # Tipos suportados: text, number, email, cpf, select, checkbox...
│
└── tests/                          # 🧪 SUÍTE DE TESTES (3 NÍVEIS)
    ├── unit/                       # Testes puros de lógica (Vitest)
    │   ├── dynamicFormBuilder.spec.ts # Testa geração de Zod e Regex dinâmicos
    │   └── csvExporter.spec.ts
    ├── nuxt/                       # Testes de componentes e composables (@nuxt/test-utils)
    │   ├── FormBuilderDrawer.nuxt.spec.ts
    │   └── DynamicEnrollmentModal.nuxt.spec.ts
    └── e2e/                        # Testes de ponta a ponta no navegador real (Playwright)
        ├── create-and-publish.spec.ts
        └── public-enrollment.spec.ts
```

---

## 4. Modelagem de Dados (Drizzle ORM + MySQL)

Abaixo está o desenho relacional-híbrido otimizado para suportar rascunhos editáveis, publicação via snapshots imutáveis e respostas dinâmicas:

### Diagrama Entidade-Relacionamento (Conceitual)

```mermaid
erDiagram
    USERS ||--o{ LANDING_PAGES : "cria/gerencia"
    USERS ||--o{ FORM_TEMPLATES : "biblioteca de formularios"
    LANDING_PAGES ||--o{ OFFERS : "contem (cursos/eventos)"
    LANDING_PAGES ||--o{ SNAPSHOTS : "gera versoes"
    SNAPSHOTS ||--o{ SUBMISSIONS : "recebe inscricoes"

    USERS {
        varchar id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamp created_at
    }

    FORM_TEMPLATES {
        varchar id PK
        varchar user_id FK
        varchar name
        json fields "DynamicFormField[] com order"
        timestamp updated_at
    }

    LANDING_PAGES {
        varchar id PK
        varchar user_id FK
        varchar slug UK
        varchar title
        text description "editavel textarea; newlines preservados"
        json theme_config
        varchar banner_url "pos-MVP imagens/S3"
        enum status "DRAFT | PUBLISHED | UNPUBLISHED"
        varchar active_snapshot_id FK
        int total_views
        timestamp updated_at
    }

    OFFERS {
        varchar id PK
        varchar landing_page_id FK
        varchar title
        text summary
        varchar location_or_format
        int max_slots
        json form_fields_schema "Array de perguntas customizadas"
        int display_order
    }

    SNAPSHOTS {
        varchar id PK
        varchar landing_page_id FK
        int version_number
        json frozen_payload "Copia completa da LP + Offers + Forms"
        timestamp published_at
    }

    SUBMISSIONS {
        varchar id PK
        varchar landing_page_id FK
        varchar snapshot_id FK
        varchar offer_id "ID da oferta dentro do snapshot"
        json answers_data "Respostas chave-valor dinamicas"
        varchar ip_hash
        timestamp submitted_at
    }
```

### Form Templates (biblioteca reutilizável por conta)

- Cada usuário pode salvar templates (`form_templates`) com o mesmo contrato `DynamicFormField[]` (incluindo `order`).
- Aplicar template a uma offer **copia** os fields para `form_fields_schema` (sem vínculo live).
- Edição pontual de perguntas na offer: `PATCH /api/landing-pages/:id/offers/:offerId` (`formFieldsSchema`).
- Reordenação de perguntas: `PATCH .../offers/:offerId/form-fields/reorder` com `{ fieldIds }` — UI usa **vue-draggable-plus** e só persiste ao clicar em Salvar.
- Fora do MVP: export/import entre contas e upload de imagens (S3).

### Estrutura do JSON de Campos Dinâmicos (`form_fields_schema`)

Cada curso/evento (`offers`) possui um array de objetos seguindo esta tipagem rigorosa em `shared/types/snapshot.types.ts`:

```typescript
export type DynamicFieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "phone"
  | "cpf"
  | "select"
  | "checkbox";

export interface DynamicFormField {
  id: string; // UUID curto imutável (ex: "f_8a92b1") -> Chave no JSON de respostas
  label: string; // Ex: "Qual sua escolaridade?" ou "CPF do Aluno"
  placeholder?: string;
  type: DynamicFieldType;
  required: boolean;
  options?: string[]; // Usado apenas quando type === 'select'
  validation?: {
    minLength?: number;
    maxLength?: number;
    regexPattern?: string; // Ex: "^[A-Za-zÀ-ÿ\\s]+$" (Apenas letras)
    regexErrorMessage?: string; // Ex: "Não utilize números ou caracteres especiais"
  };
  order: number;
}
```

---

## 5. Fluxos Críticos Detalhados

### 5.1. O Motor de Validação Dinâmica (`shared/schemas/dynamicForm.builder.ts`)

Este é o coração técnico que resolve o problema de validar formulários desconhecidos em tempo de execução usando **Zod**:

1. O componente `DynamicEnrollmentModal.vue` (front-end) e a rota `POST /api/public/enroll` (back-end) recebem o array `DynamicFormField[]` vindo do Snapshot.
2. Ambos chamam `buildDynamicZodSchema(fields)`.
3. A função itera sobre cada campo:
   - Inicia com `let schema = z.string()` (ou `z.boolean()` para checkbox).
   - Se `field.type === 'email'`, encadeia `.email('E-mail inválido')`.
   - Se `field.validation?.minLength`, encadeia `.min(field.validation.minLength)`.
   - Se `field.validation?.maxLength`, encadeia `.max(field.validation.maxLength)`.
   - Se `field.validation?.regexPattern`, instancia `new RegExp(field.validation.regexPattern)` dentro de um `try/catch` seguro e encadeia `.regex(regex, field.validation.regexErrorMessage)`.
   - Se `!field.required`, encadeia `.optional().or(z.literal(''))`.
4. O resultado é um `z.object(shape)` padrão do Zod! No front-end, ele é passado diretamente para `toTypedSchema()` do `@vee-validate/zod`. No back-end, executa `schema.safeParse(body.answers)`.

### 5.2. Fluxo de Publicação e Snapshot

1. Usuário edita livremente a Landing Page (status permanece `DRAFT` ou `PUBLISHED` com alterações pendentes).
2. Usuário clica em **"Publicar Versão"**.
3. `snapshot.service.ts` busca os dados atuais da `landing_page` e todas as suas `offers` ordenadas.
4. Valida se há pelo menos 1 curso/evento cadastrado e se cada curso possui pelo menos 1 campo no formulário.
5. Insere um novo registro na tabela `snapshots` com `version_number = última_versão + 1` e o objeto completo em `frozen_payload`.
6. Atualiza `landing_pages.active_snapshot_id` com o ID recém-criado e `status = 'PUBLISHED'`.
7. Chama `cacheService.invalidate(`lp:${slug}`)` para que o próximo visitante já receba a nova versão.

### 5.3. Fluxo de Exportação de Dados (CSV / TXT)

1. No painel `/analytics/[id]`, o usuário filtra por curso específico (ex: "Curso de Excel Avançado") e clica em **Exportar CSV**.
2. A rota `GET /api/landing-pages/[id]/export?offerId=xyz&format=csv` é acionada.
3. O `analytics.service.ts` busca todas as `submissions` daquele `offerId`.
4. Coleta todos os `DynamicFormField` presentes nos snapshots relacionados àquela oferta (criando uma união ordenada de colunas, caso o formulário tenha sofrido alterações entre a `v1` e a `v2`).
5. Gera o cabeçalho: `Data Inscrição;Versão Form;Nome Completo;CPF;...`
6. Itera sobre as inscrições, buscando `submission.answers_data[field.id] ?? ''`, sanitizando quebras de linha e ponto-e-vírgula, e devolve o arquivo com header `Content-Type: text/csv; charset=utf-8` (com BOM `\uFEFF` para abrir perfeitamente acentuado no Excel).

---

## 6. Roteiro de Execução (Roadmap em Fases)

Para construir esse projeto de forma organizada sem se perder na complexidade, siga esta ordem de implementação:

### Fase 1: Fundação, Infraestrutura & Auth

- [x] Inicializar projeto Nuxt 3 com PNPM (`pnpm dlx nuxi@latest init`).
- [x] Configurar `docker-compose.yml` com MySQL 8.0 e conectar o Drizzle ORM (`server/database/`).
- [x] Configurar Tailwind CSS, Shadcn-vue e Lucide Icons na layer `layers/base`.
- [x] Estruturar as pastas `layers/` e registrá-las no `nuxt.config.ts` raiz via propriedade `extends`.
- [x] Implementar autenticação (`argon2` + Cookie `HttpOnly`) e o middleware `02.authGuard.ts`.

### Fase 2: CRUD de Landing Pages & Construtor de Formulários Dinâmicos

- [x] Criar telas do `layers/dashboard` para listar, criar e excluir rascunhos de Landing Pages.
- [x] CRUD de `form_templates` + apply em offer + reorder de perguntas (`vue-draggable-plus`, persistência só no Salvar).
- [ ] Construir o `layers/builder` com abas: _Aparência & Dados Gerais_ e _Cursos & Formulários_.
- [x] Desenvolver o `FormBuilderDrawer.vue` permitindo adicionar, reordenar e configurar regras de validação (tamanho, obrigatoriedade, presets de Regex como "Apenas letras", "Apenas números", "CPF") para cada curso.
- [x] Implementar o `shared/schemas/dynamicForm.builder.ts` e cobri-lo com **testes unitários** no Vitest.

### Fase 3: Engine de Snapshots, Cache & Visualizador Público

- [ ] Implementar `snapshot.service.ts` (rotas `publish` e `unpublish`).
- [x] Configurar o `cache.service.ts` usando `useStorage('cache')` do Nitro.
- [ ] Construir a layer `layers/public-viewer` (`/p/[slug]`) aplicando dinamicamente as cores do snapshot e renderizando o modal de inscrição com VeeValidate + Zod dinâmico.
- [x] Implementar `POST /api/public/enroll` e o cron job `server/tasks/flushViews.ts`.

### Fase 4: Analytics, Exportação & Testes E2E

- [ ] Construir `layers/analytics` exibindo KPIs (Views, Inscritos, Taxa de Conversão) e tabela dinâmica de inscritos.
- [ ] Implementar exportação em `.csv` e `.txt` no `analytics.service.ts`.
- [ ] Escrever testes de componentes (`@nuxt/test-utils`) para o Form Builder e testes E2E (Playwright) cobrindo o fluxo: _Criar LP $\rightarrow$ Criar Form Dinâmico $\rightarrow$ Publicar $\rightarrow$ Inscrever Aluno $\rightarrow$ Exportar CSV_.

### Fase 5: Documentação de Portfólio & Deploy no Render

- [x] Criar `seed.ts` rico para que o ambiente de demonstração já tenha Landing Pages publicadas (ex: "Semana da Tecnologia" e "Cursos Profissionalizantes 2026") com inscrições simuladas.
- [ ] Escrever um `README.md` de alto nível explicando as decisões arquiteturais (Nuxt Layers, Semi-MVC, Snapshots Imutáveis, Cache-Aside e a estratégia de Wildcard Subdomains vs. Path Routing).
- [ ] Configurar Web Service no Render (`Build Command: pnpm install && pnpm build`, `Start Command: node .output/server/index.mjs`) conectado a um banco MySQL gerenciado (ex: Aiven, TiDB Cloud ou Railway/Render).
