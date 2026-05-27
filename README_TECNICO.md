# OBJETIVO

Diagnóstico e correção de inicialização do projeto MadeiraCRM em ambiente local, cobrindo:

- falha do seed Prisma
- falha de build CSS no Next.js/Tailwind

# STACK TECNOLÓGICA

- Next.js 16.2.6 (App Router)
- React 19
- TypeScript
- Prisma ORM 7.8.0
- NextAuth 5 beta
- Tailwind CSS 4 + `@tailwindcss/postcss`

# INTEGRAÇÕES & APIs

- Banco PostgreSQL via `DATABASE_URL`.
- Autenticação com NextAuth (`/api/auth/[...nextauth]`).

# CONFIGURAÇÕES (ENV/BUILD)

Variáveis relevantes:

- `DATABASE_URL`
- `DIRECT_URL` (pode continuar no `.env`, mas a config atual usa apenas `DATABASE_URL` no Prisma 7)
- `AUTH_SECRET`

Mudanças aplicadas para Prisma 7:

- `prisma/schema.prisma`: removidos `url` e `directUrl` de `datasource db`.
- `prisma.config.ts`: criado com `defineConfig`, `datasource.url` e `migrations.seed`.

# SEGURANÇA & PRIVACIDADE (DLP)

- Sem credenciais hardcoded.
- Uso de variáveis de ambiente para conexão de banco e segredo de auth.
- Middleware/Proxy mantém controle de acesso por sessão.

# ARQUITETURA & LÓGICA

## Backend

- Prisma Client inicializado em `src/lib/prisma.ts` com estratégia de singleton para dev.
- NextAuth dividido entre:
  - `src/lib/auth.config.ts` (config leve, Edge-safe)
  - `src/lib/auth.ts` (Node-only, com PrismaAdapter e Credentials).

## Frontend

- `src/app/layout.tsx` importa `src/app/globals.css`.
- Falha em `globals.css` bloqueia render por erro em pipeline PostCSS/Tailwind.

# INTERFACE & UX

- Rota raiz redireciona para `/dashboard` (autenticado) ou `/auth/login`.
- Quando o erro de CSS ocorre, `/auth/login` retorna 500.

# CAUSAS RAIZ IDENTIFICADAS

1. Seed (`prisma/seed.ts`) instanciando `PrismaClient` diretamente, enquanto o client local estava em estado incompatível com o erro `PrismaClientConstructorValidationError` (`adapter`/`accelerateUrl` não fornecido).
2. `src/app/globals.css` com `@import "tailwindcss-animate"`, sintaxe incompatível com Tailwind CSS 4 nesse pipeline, gerando `CssSyntaxError` no boot do Next.

# CORREÇÕES APLICADAS

1. `prisma/seed.ts` foi alterado para reutilizar o singleton de `src/lib/prisma.ts` em vez de criar uma nova instância local de `PrismaClient`.

2. `src/app/globals.css` foi alterado de:
   - `@import "tailwindcss-animate";`
   para:
   - `@plugin "tailwindcss-animate";`

3. Logs do seed foram normalizados para saída textual direta.

# VALIDAÇÃO RECOMENDADA

Executar nesta ordem:

1. `npm run db:generate`
2. `npm run db:seed`
3. `npm run dev`

Se o erro CSS persistir, validar versão e compatibilidade de `tailwindcss-animate` com Tailwind 4.

# STATUS ATUAL

- Correção do seed aplicada em código.
- Correção de sintaxe Tailwind aplicada em `globals.css`.
- Estrutura de rotas saneada:
  - Removidos diretórios vazios/inválidos fora do grupo `(app)/`: `dashboard/`, `leads/`, `orcamentos/`, `followups/`, `relatorios/`, `configuracoes/` e `auth/{login}/`.
  - Criados stubs de `page.tsx` dentro de `src/app/(app)/` para todas as rotas do sidebar: `leads`, `leads/[id]`, `leads/kanban`, `orcamentos`, `orcamentos/[id]`, `followups`, `templates`, `relatorios`, `configuracoes`.
  - TypeScript sem erros (`tsc --noEmit` limpo).
- Falta validação final em execução local:
  - `npm run db:generate`
  - `npm run db:seed`
  - Testar login e navegação ponta a ponta no browser