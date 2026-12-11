---
paths:
  - "**/*.{controller,service,use-case,interceptor,repository,guard,filter,decorator,module,presenter,mapper,entity,dto,error}.ts"
---

# NestJS Architecture

- **Layers:** Controllers handle HTTP; use cases orchestrate workflows; domain owns business rules; infrastructure handles external systems. Services and cross-cutting components MUST respect these boundaries.
- **Domain:** Entities, value objects, and invariants stay independent of NestJS, Prisma, and HTTP. NEVER use Prisma models as entities or create entities without domain justification.
- **Repositories:** Contracts are infrastructure-independent abstract classes; concrete repositories extend them and are bound through DI.
- **Mappers:** Map Prisma models to contract types inside infrastructure; NEVER let raw Prisma models cross that boundary. No redundant mappings.
- **Presenters:** Controllers ALWAYS return use-case output through a presenter in `http/presenters/`, free of business logic and persistence.
- **DI:** Constructor injection with `private readonly` dependencies, except those forwarded to a base class via `super()`.
- **Modules:** Encapsulate providers and export only what other modules need. No circular dependencies; NEVER use `forwardRef()` to hide them.
- **Errors:** Application code throws `AppError` subclasses (extending the bases in `src/shared/errors`, each declaring a `code`), never NestJS HTTP exceptions; the global filter maps them to HTTP.
- **HTTP:** Validate request DTOs with `class-validator`. Document every route in Swagger (response type and `@ApiErrorResponses`).
- **Config:** Read environment values through `ConfigService`, not `process.env`, outside bootstrap (`main.ts`, root module setup) and config loading.
