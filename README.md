# MovFit Backend

API do MovFit, construída com NestJS sobre Fastify, Prisma e PostgreSQL.

## Stack

- **NestJS** (adapter Fastify, não Express)
- **Prisma 7** — client gerado em `generated/prisma` (importado como `generated/prisma/...`, nunca `@prisma/client`)
- **PostgreSQL**
- **Redis** (via `@nestjs-modules/ioredis`) — usado para blacklist de tokens JWT
- **nestjs-cls** — contexto de requisição
- **Biome** — linter e formatter combinados
- **pnpm** (workspace) + **lefthook** — hooks de git

## Requisitos

- Node.js 24.x
- pnpm 12.3.4
- PostgreSQL
- Redis

## Instalação

```bash
pnpm install
```

Configure as variáveis de ambiente necessárias (banco de dados, Redis, JWT, etc.) e gere o client do Prisma:

```bash
npx prisma generate
```

## Comandos

| Comando | Descrição |
| --- | --- |
| `pnpm start:dev` | Inicia o servidor em modo watch (porta padrão 4949) |
| `pnpm build` | Build via `nest build` |
| `pnpm typecheck` | `tsc --noEmit`, sem compilar |
| `pnpm lint` / `pnpm lint:fix` | Lint com Biome |
| `pnpm format` | Formata com Biome |
| `pnpm test` | Testes unitários (Jest) |
| `pnpm test:watch` / `pnpm test:cov` | Testes em watch mode / com cobertura |
| `pnpm test:e2e` | Testes e2e |
| `npx prisma migrate dev` | Cria/aplica migração (schema em `prisma/schema.prisma`) |
| `npx prisma generate` | Gera o client do Prisma |

O seed do banco fica em `src/infra/database/prisma/seed.ts` (configurado em `prisma.config.ts`).

> Os hooks do lefthook rodam format + lint:fix + typecheck no pre-commit e typecheck + test:cov no pre-push. Não pule esses hooks.

## Arquitetura

O código em `src/modules/<nome>` segue uma arquitetura em camadas (Clean/Hexagonal) repetida em todo módulo:

```
modules/<nome>/
  domain/
    entities/           # entidades de domínio
    repositories/        # classes abstratas (contratos) — a classe abstrata é o próprio token de DI
      types/              # tipos de input/output dos métodos do repositório
    contracts/           # contratos de infra (hasher, token generator, etc.)
  application/
    use-cases/            # um arquivo por caso de uso, com método `execute()`
      tests/                # specs dos use-cases
    errors/               # erros de domínio/aplicação
    types/                # DTOs internos de input/output dos use-cases
  infra/
    repositories/         # implementação Prisma dos contratos de domain/repositories
    providers/             # implementações de contratos (ex: bcrypt, jwt, redis)
  http/
    <nome>.controller.ts
    dtos/                  # class-validator DTOs de entrada
    presenters/            # formatação da resposta HTTP a partir da entidade/model
  <nome>.module.ts
```

Principais pontos:

- **DI de repositórios/contratos**: a classe abstrata é registrada como token de injeção; use-cases dependem sempre da abstração, nunca da implementação Prisma diretamente.
- **Erros**: erros de aplicação/domínio estendem uma das classes em `src/http/errors/`, mapeadas para status HTTP pelo `HttpExceptionFilter` global.
- **Contexto de requisição**: `RequestContextService` (baseado em `nestjs-cls`) carrega `userId`, `timezone`, `locale`, `language` durante o ciclo de vida da requisição.
- **Guards globais**: `JwtAuthGuard` → `OnboardingGuard` → `ThrottlerGuard`, com decorators `@IsPublic()` e `@SkipOnboarding()` para exceções.
- **Transações**: `TransactionRunner` expõe `run(callback)` para operações atômicas entre múltiplos repositórios.
- **Versionamento de API**: via URI (`/v1/...`).
- **Swagger**: disponível em `/docs` quando o servidor está rodando.

Mais detalhes de convenções em [`CLAUDE.md`](./CLAUDE.md).
