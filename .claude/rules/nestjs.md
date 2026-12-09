---
paths:
  - "**/*.controller.ts"
  - "**/*.service.ts"
  - "**/*.use-case.ts"
  - "**/*.interceptor.ts"
  - "**/*.repository.ts"
  - "**/*.guard.ts"
  - "**/*.filter.ts"
  - "**/*.decorator.ts"
  - "**/*.module.ts"
  - "**/*.presenter.ts"
  - "**/*.mapper.ts"
  - "**/*.entity.ts"
description: Apply when creating or modifying NestJS components, layer boundaries, dependency injection, or persistence and HTTP adapters.
---

# NestJS Architecture

- **Repositories:** Define infrastructure-independent contracts as abstract classes. Concrete repositories MUST extend their contracts and be registered through NestJS DI.
- **Domain:** Keep domain entities, value objects, and invariants independent of NestJS, Prisma, and HTTP. NEVER use Prisma models as domain entities or create entities without domain justification.
- **Mappers:** Map persistence models to repository contract types within the infrastructure layer. NEVER expose raw Prisma models across this boundary. Avoid redundant mappings.
- **Presenters:** ALWAYS transform use-case outputs through HTTP presenters in controllers. Keep presenters under `http/presenters/`, without business logic or persistence dependencies.
- **Layer boundaries:** Controllers handle HTTP; use cases orchestrate application workflows; domain owns business rules; infrastructure handles external systems. Services and cross-cutting components MUST respect these boundaries.
- **Modules:** Keep providers encapsulated, export only necessary dependencies, and avoid circular dependencies. NEVER use `forwardRef()` to conceal architectural problems.
- **Conventions:** Inspect and follow existing module structures, naming, and abstractions. Obtain explicit authorization before introducing conflicting architectural patterns or changing layer boundaries.
