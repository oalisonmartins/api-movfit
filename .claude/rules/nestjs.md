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
---

# NestJS Architecture Rules

## 1. Repository Abstractions

- ALWAYS define repository contracts as abstract classes, NEVER as injectable TypeScript interfaces.
- Place repository abstractions in the appropriate application or domain layer, according to the responsibility and conventions of the module.
- Infrastructure repository implementations MUST extend their corresponding abstract repository classes.
- Inject repository abstractions into use cases through NestJS dependency injection. Register the appropriate concrete implementations in the module configuration.
- Repository abstractions MUST NOT depend on Prisma or other infrastructure-specific implementations.

Example:

```ts
export abstract class ExampleRepository {
  abstract exampleMethod(): Promise<ExampleEntity>;
}
```

## 2. Domain Entities

- NEVER use Prisma-generated models as domain entities or expose them directly to application or domain layers.
- Define domain entities within the module's `domain/` directory when the concept requires domain identity, behavior, or invariants.
- Keep domain entities independent of NestJS, Prisma, HTTP DTOs, and other infrastructure-specific concerns.
- Use explicit domain types and value objects where they provide meaningful domain guarantees.
- Do not create domain entities solely to duplicate database structures without a domain-related justification.

Example:

```ts
export interface ExampleEntity {
  id: string;
}
```

## 3. Presenters

- ALWAYS use presenters to transform use-case results into the appropriate HTTP response representation, and apply them in the controller (see `general.md`, section 5.3).
- Place HTTP presenters under the module's `http/presenters/` directory, following the established module structure.
- Presenters MUST receive domain entities or application-level types, never raw Prisma models.
- Presenters are responsible for HTTP-facing representation, serialization, and presentation-specific transformations.
- NEVER place business rules, database access, or application orchestration inside presenters.
- Keep HTTP response formats independent of domain entities and persistence models.

## 4. Mappers

- ALWAYS use mappers at the persistence boundary to prevent raw Prisma models from leaking into application or domain layers.
- Repository implementations MUST map Prisma results into the types required by their repository contracts before returning them.
- Keep persistence-to-domain or persistence-to-application transformations inside the infrastructure boundary.
- Use explicit mapping methods with clear input and output types.
- Handle nullable fields, relations, enums, dates, and other representation differences deliberately.
- Do not put HTTP presentation logic in persistence mappers; that responsibility belongs to presenters.
- Avoid redundant mapping when data already conforms to the target contract and no boundary transformation is necessary.

## 5. Dependency Injection and Modules

- Follow NestJS dependency injection conventions and the existing module structure.
- Register concrete repository implementations against their abstract repository classes using the appropriate provider configuration.
- Keep each module responsible for its own providers, controllers, and exports.
- Export providers only when they are required by other modules.
- Avoid circular dependencies and unnecessary cross-module coupling.
- Do not use `forwardRef()` to conceal architectural problems when a cleaner dependency structure is feasible.

## 6. Layer Responsibilities

- **Controllers:** Handle HTTP requests, invoke use cases, and return presenter-formatted responses. Do not implement business rules.
- **Use cases:** Orchestrate application operations and enforce application-level business workflows.
- **Domain:** Own domain entities, value objects, domain rules, and invariants.
- **Repositories:** Define persistence contracts and implement data access through infrastructure adapters.
- **Mappers:** Translate between persistence representations and application or domain representations.
- **Presenters:** Transform application outputs into HTTP-facing representations.
- **Services:** Implement responsibilities appropriate to their layer. Do not introduce services that duplicate use-case responsibilities or bypass established architectural boundaries.
- **Guards, interceptors, filters, and decorators:** Use them for their respective NestJS cross-cutting or request-processing responsibilities, not as substitutes for business logic.

## 7. Existing Conventions

- Before creating or modifying a component, inspect the corresponding module and follow its established structure and naming conventions.
- Reuse existing abstractions, mappers, presenters, and error-handling mechanisms whenever appropriate.
- Do not introduce a new architectural pattern or change an established layer boundary without a concrete justification.
- If a significant architectural change conflicts with the project's established rules, ask the user before proceeding.