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
