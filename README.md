# FormForge

Esqueleto Nuxt Full-Stack para a plataforma de **gestão de fichas de inscrição e landing pages dinâmicas**.

Baseado no [blueprint.md](./blueprint.md): Nuxt Layers no front, Semi-MVC no Nitro, MySQL + Drizzle, autenticação com cookie HttpOnly (`nuxt-auth-utils`) e Argon2.

## O que já vem pronto

- Arquitetura de pastas (`layers/*` + `server/*` + `shared/*`)
- Design system Shadcn-vue (layer `base`)
- Login / logout / me + middleware de rota
- Schema `users` (id, name, email, password_hash, created_at)
- Docker Compose só com MySQL 8 local
- Vitest (unit / nuxt / e2e)

## Setup rápido

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Credenciais demo após o seed: `admin@formforge.demo` / `senha123`

## Scripts

| Script | Descrição |
|--------|-----------|
| `pnpm dev` | Dev server |
| `pnpm build` | Build de produção |
| `pnpm db:migrate` | Aplica migrations Drizzle |
| `pnpm db:seed` | Cria admin demo |
| `pnpm test` | Roda a suíte Vitest |

## Cache & page views

Decisões conscientes para o escopo de portfólio (um processo Nitro):

1. **Cache-Aside do snapshot público** — `GET /api/public/[slug]` lê `useStorage('cache')` (`public:landing-page:{slug}`). Miss busca MySQL, preenche o cache (TTL 1h como rede de segurança). Publish, unpublish, delete e troca de slug **invalidam** a chave explicitamente.
2. **Views em buffer + flush** — cada visita pública (cache hit ou miss) faz `+1` em `views:landing-page:{id}` na memória. A task `flush-views` (cron a cada 1 min) consome o buffer e persiste com `UPDATE total_views = total_views + delta` atômico. O dashboard pode ficar ~1 min atrasado; o MySQL não sofre `UPDATE` por F5.
3. **Fora deste MVP (de propósito)** — driver Redis/Upstash para multi-instância e `INCR` atômico; proteção a cache stampede. O contrato de `cache.service` já isola o storage para essa evolução sem reescrever a regra de negócio.
