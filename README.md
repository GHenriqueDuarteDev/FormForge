# FormForge

## Do que se trata esse projeto

O FormForge é uma **plataforma full-stack para criar landing pages de inscrição e gerenciar as fichas que cada oferta exige**. Uma instituição monta a página, define cursos ou eventos, desenha o formulário de cada um, publica um link público e acompanha visualizações, conversão, vagas e respostas no mesmo painel.

O problema que a plataforma resolve é cotidiano em escolas, secretarias acadêmicas, cursos livres e eventos: cada oferta pede perguntas diferentes; o edital muda depois que a página já está no ar; as respostas chegam em formatos incompatíveis; e o time precisa exportar a lista sem perder o histórico do que o candidato realmente viu. O FormForge trata a página publicada como um documento versionado. O visitante sempre vê o snapshot ativo. Cada inscrição fica amarrada à versão usada no momento do envio.

Do ponto de vista de quem usa, o fluxo é direto. Você entra no painel, cria uma landing page, escolhe cores e textos, cadastra ofertas com limite de vagas, monta as perguntas (texto, e-mail, CPF, telefone, lista, escolha única, confirmação), salva templates reutilizáveis na conta e publica. A página pública sai em `/p/[slug]`. No painel, você lê indicadores da conta e de cada página, filtra inscrições por oferta e exporta CSV ou TXT.

Do ponto de vista de arquitetura, o sistema é um **Nuxt 4 full-stack** em TypeScript estrito: layers no frontend, Semi-MVC no Nitro, contratos Zod compartilhados, MySQL 8 com modelagem híbrida (colunas relacionais + JSON), autenticação por cookie HttpOnly e Argon2id, cache-aside do snapshot público, contagem de views em buffer e integração contínua em Pull Requests. O desenho completo das decisões está em [blueprint.md](./blueprint.md).

## Principais linguagens e tecnologias utilizadas

- **TypeScript**: tipagem ponta a ponta no app, no servidor Nitro e nos contratos de `shared/` — o mesmo formato de landing page, oferta, campo e inscrição atravessa as camadas.
- **Nuxt 4 / Vue 3**: um único processo full-stack. Pages e layouts nas layers; leitura e mutação via `$fetch`/`useFetch`; sessão com `nuxt-auth-utils`; Nitro para API, cache e tarefa agendada.
- **Nuxt Layers**: o frontend é modular por responsabilidade — `base` (design system), `auth`, `dashboard`, `builder`, `analytics` e `public-viewer`. Cada layer carrega só o que aquele recorte da aplicação precisa.
- **Nitro (Semi-MVC)**: rotas HTTP finas em `server/api`, regras em `server/services`, consultas em `server/repositories`. Transporte, negócio e persistência ficam separados de propósito.
- **MySQL 8 + Drizzle ORM**: modelo relacional de usuários, páginas, ofertas, snapshots, templates e inscrições; respostas dinâmicas em coluna JSON; migrations versionadas com Drizzle Kit.
- **Zod**: schemas estáticos para autenticação, CRUD e publicação; `buildDynamicZodSchema` gera o schema **em runtime** a partir dos campos do snapshot — o formulário muda, a validação acompanha.
- **shadcn-vue + Tailwind CSS**: sidebar, sheets, dialogs, tabelas e cards acessíveis, com identidade visual própria (tema escuro, cards em vidro, prévia da página no builder).
- **VeeValidate**: formulários de login, cadastro e conta com o mesmo schema Zod usado na API.
- **Argon2id + cookie HttpOnly**: senha nunca é persistida em texto; a sessão é selada com `NUXT_APP_SECRET` e fica inacessível ao JavaScript da página.
- **Nitro Storage + scheduled tasks**: cache-aside do snapshot público e buffer de visualizações, com flush para o MySQL a cada minuto.
- **Vitest + `@nuxt/test-utils`**: testes unitários das regras de negócio, testes de componente no ambiente Nuxt e suíte e2e de login.
- **Docker Compose**: sobe o MySQL 8 local com um comando, para o restante do ambiente (Node + pnpm) permanecer leve no dia a dia.
- **GitHub Actions (CI)**: lint, typecheck e testes unitários em Pull Requests para `dev` e `main`.

## Decisões que o código deixa explícitas

Estas escolhas são o centro técnico do FormForge. Elas existem para o produto continuar correto quando a página muda, quando o formulário deixa de ser estático e quando o tráfego público cresce.

### Snapshot imutável na publicação

Editar o builder altera o rascunho. Publicar serializa título, descrição, tema, instituição, ofertas e formulários em `snapshots.frozen_payload`, incrementa a versão e aponta `active_snapshot_id`. A rota pública lê **somente** esse snapshot. Uma pergunta apagada no painel continua no ar até a próxima publicação. Cada inscrição grava o `snapshot_id` da versão vista pelo candidato — o histórico permanece auditável mesmo depois de o formulário evoluir.

A publicação exige pelo menos uma oferta, pelo menos um campo em cada formulário e o nome da instituição na conta. Sem isso, a página não vai ao ar.

### Formulário dinâmico com Zod em runtime

O schema de inscrição nasce dos campos da oferta: cada uma carrega `DynamicFormField[]`. Front e back chamam a mesma função em `shared/schemas/dynamic-form.builder.ts`, que monta um `z.object(...)` campo a campo (obrigatoriedade, e-mail, tamanho, regex, opções de select/radio, checkbox booleano). Regex inválida no snapshot é ignorada com segurança, para um padrão malformado deixar a inscrição seguir com as demais regras. O envio ainda confere `snapshotId`: se a página foi republicada no meio do preenchimento, a API responde conflito e pede recarregar.

### Modelagem híbrida

Metadados estáveis ficam em colunas (dono, slug único, status, vagas, versão, timestamps). O que varia por oferta — perguntas e respostas — fica em JSON tipado. A tabela de inscritos e o exportador reconstroem as colunas a partir dos snapshots, unindo campos de versões diferentes. Célula vazia quando a inscrição antiga não tinha a pergunta nova; o arquivo não quebra.

### Cache-aside e views em buffer

`GET /api/public/[slug]` consulta `useStorage('cache')` na chave `public:landing-page:{slug}`. Miss busca o snapshot no MySQL e preenche o cache (TTL de 1 hora como rede de segurança). Publicar, despublicar, excluir e trocar slug **invalidam** a chave na hora.

Cada visita pública incrementa `views:landing-page:{id}` em memória. A task `flushViews` (cron a cada 1 minuto) persiste o delta com `UPDATE total_views = total_views + delta`. O dashboard pode atrasar cerca de um minuto, e o MySQL recebe um único `UPDATE` em lote por página a cada flush.

O cache atual é em memória, adequado a um processo Nitro. O `cache.service` já isola o storage para um driver Redis quando houver mais de uma instância.

### Isolamento por conta, vagas e abuso

Rotas de `/api/landing-pages` e `/api/form-templates` passam pelo `authGuard`. Toda leitura ou mutação de página exige `assertLandingPageOwnedByUser` — o identificador sozinho não atravessa contas. Oferta com `maxSlots` recusa inscrição quando a capacidade acaba. `POST /api/public/enroll` tem rate limit (5 tentativas por origem a cada 60 segundos). O IP entra no banco somente como HMAC-SHA256.

### Templates copiados para a oferta

A conta mantém uma biblioteca de formulários. Aplicar um template **copia** os campos para a oferta. A oferta passa a ter a própria cópia, e os snapshots já publicados permanecem intactos.

## CI/CD

### Integração contínua (CI)

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em **Pull Requests para `main` e `dev`**, e também em **push para `dev`**:

| Job | O que valida |
| --- | --- |
| **quality** | `pnpm install --frozen-lockfile`, ESLint e `nuxt typecheck` |
| **unit** | `pnpm install --frozen-lockfile` e testes unitários Vitest (`pnpm test:unit`) |

Lint, tipos e regras de negócio (snapshot, formulário dinâmico, analytics, exportação, rate limit, autenticação) são verificados antes do merge.

Localmente, a suíte completa é:

| Script | Descrição |
| --- | --- |
| `pnpm test` | Roda os projetos Vitest (`unit`, `nuxt`, `e2e`) |
| `pnpm test:unit` | Regras de domínio e schemas |
| `pnpm test:nuxt` | Componentes e contexto Nuxt |
| `pnpm test:e2e` | Fluxo de login no navegador |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Checagem de tipos do Nuxt |

### Entrega e branches

O FormForge é um processo Nuxt/Nitro (`pnpm build` → `node .output/server/index.mjs`) ao lado de um MySQL. O Compose deste repositório cobre o banco de desenvolvimento; o app sobe no host com pnpm.

Fluxo de branches: feature → `dev` → `main`.

## Instruções de instalação e uso

### Uso

- Com o ambiente no ar, acesse: [http://localhost:3000](http://localhost:3000)
- A tela de login já sugere as credenciais de demo. Depois do seed, o painel abre com páginas publicadas, rascunhos, inscrições e templates da instituição **UniForma**.

### Exemplos de uso

#### Credencial de demo (após o seed)

| Papel | E-mail | Senha |
| --- | --- | --- |
| Administrador da conta demo | `admin@formforge.demo` | `senha123` |

Você também pode criar uma conta em `/register` (nome, e-mail, senha e instituição).

Páginas públicas já publicadas no seed, entre outras:

- [http://localhost:3000/p/semana-da-tecnologia](http://localhost:3000/p/semana-da-tecnologia)
- [http://localhost:3000/p/cursos-profissionalizantes-2026](http://localhost:3000/p/cursos-profissionalizantes-2026)
- [http://localhost:3000/p/processo-seletivo-2026](http://localhost:3000/p/processo-seletivo-2026)

#### Fluxo sugerido

1. Entre com a conta demo e leia o painel: inscrições, alcance, situação das páginas e ocupação de vagas.
2. Abra **Semana da Tecnologia**, entre no builder e altere título ou cor. A prévia muda na hora; a página pública só muda depois de salvar e publicar de novo.
3. Abra a página pública `/p/semana-da-tecnologia` e confira tema, ofertas, vagas e as perguntas de cada ficha.
4. Volte às análises da mesma página: KPIs, desempenho por oferta, histórico de versões, tabela de inscritos e exportação CSV/TXT.
5. Em **Conta**, veja os templates (`Inscrição padrão`, `Evento rápido`, `Processo seletivo`) e aplique um deles a uma oferta no builder.

### Pré-requisitos

- **Node.js 22+** e **pnpm 11**
- **Docker** e **Docker Compose** (MySQL 8 local)

### Variáveis de ambiente

Crie um arquivo `.env` na raiz com os valores do Compose local:

```env
NUXT_DATABASE_HOST=127.0.0.1
NUXT_DATABASE_PORT=3306
NUXT_DATABASE_USER=formforge
NUXT_DATABASE_PASSWORD=formforge
NUXT_DATABASE_NAME=formforge_db
NUXT_PUBLIC_APP_URL=http://localhost:3000
NUXT_APP_SECRET=troque-por-um-segredo-com-pelo-menos-32-caracteres
NUXT_IP_HASH_SECRET=troque-por-um-segredo-longo-de-hmac
```

`NUXT_APP_SECRET` sela o cookie de sessão e precisa ter pelo menos 32 caracteres. `NUXT_IP_HASH_SECRET` alimenta o HMAC do IP nas inscrições e no rate limit. Em qualquer ambiente compartilhado, use segredos longos e distintos.

### Instalação

#### Ubuntu

1. Instale o Docker Engine e o plugin Compose: [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
2. Instale o Node.js 22+ e o pnpm.
3. Clone o repositório:

```bash
git clone https://github.com/GHenriqueDuarteDev/FormForge.git
```

4. Entre no diretório:

```bash
cd FormForge
```

5. Instale as dependências:

```bash
pnpm install
```

6. Crie o `.env` conforme a seção acima.

7. Suba o MySQL:

```bash
docker compose up -d
```

8. Aplique as migrations e popule o banco:

```bash
pnpm db:migrate
pnpm db:seed
```

9. Suba o app:

```bash
pnpm dev
```

10. Abra [http://localhost:3000](http://localhost:3000).

#### Windows

1. Instale o [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) e o Node.js 22+ com pnpm.
2. Clone o repositório:

```cmd
git clone https://github.com/GHenriqueDuarteDev/FormForge.git
```

3. Entre no diretório:

```cmd
cd FormForge
```

4. Instale as dependências:

```cmd
pnpm install
```

5. Crie o `.env` conforme a seção acima.

6. Suba o MySQL:

```cmd
docker compose up -d
```

7. Aplique as migrations e popule o banco:

```cmd
pnpm db:migrate
pnpm db:seed
```

8. Suba o app:

```cmd
pnpm dev
```

9. Abra [http://localhost:3000](http://localhost:3000).

#### macOS

1. Instale o [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/) e o Node.js 22+ com pnpm.
2. Clone o repositório:

```bash
git clone https://github.com/GHenriqueDuarteDev/FormForge.git
```

3. Entre no diretório:

```bash
cd FormForge
```

4. Instale as dependências:

```bash
pnpm install
```

5. Crie o `.env` conforme a seção acima.

6. Suba o MySQL:

```bash
docker compose up -d
```

7. Aplique as migrations e popule o banco:

```bash
pnpm db:migrate
pnpm db:seed
```

8. Suba o app:

```bash
pnpm dev
```

9. Abra [http://localhost:3000](http://localhost:3000).

### Scripts úteis

| Script | Descrição |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção (Nitro) |
| `pnpm preview` | Sobe o build localmente |
| `pnpm db:generate` | Gera migration a partir do schema Drizzle |
| `pnpm db:migrate` | Aplica migrations |
| `pnpm db:seed` | Cria a conta demo, páginas, templates e inscrições |
| `pnpm db:studio` | Abre o Drizzle Studio |

Health check da API (inclui ping no banco): [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Contato

Se você tiver alguma dúvida, entre em contato:

- **Gustavo Henrique**
- E-mail: [ghrduarte@hotmail.com](mailto:ghrduarte@hotmail.com)
- GitHub: [GHenriqueDuarteDev](https://github.com/GHenriqueDuarteDev)
