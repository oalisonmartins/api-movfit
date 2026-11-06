# General Project Rules

## 1. Project Overview

This project is a fitness-focused SaaS designed to centralize workout management, personalized nutrition, and fitness health tracking in a single application.

The platform must accommodate users of all fitness experience levels, from beginners to advanced practitioners.

### Core Features

- **Workout Management:** Complete workout management, including workout plans, exercises, and training sessions.
- **Personalized Nutrition:** Generate personalized diet plans based on each user's profile, goals, and preferences.
- **Personalized Workouts:** Generate individualized workout plans based on each user's profile, goals, and preferences.
- **Fitness Health Tracking:**
  - Food and nutrition tracking.
  - Daily hydration tracking.
  - Weight history.
  - Body measurement history.
- **Notifications:**
  - Periodic weight logging reminders, with configurable weekly, biweekly, or monthly intervals.
  - Daily hydration reminders with customizable schedules.
  - Workout reminders with customizable schedules.
  - Meal reminders with customizable schedules.

Each major feature is organized into its own module under `src/modules/`.

## 2. Technology Stack

The project uses the following technologies and tools:

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- Redis
- RxJS
- Jest
- Supertest
- Biome
- Lefthook

Before introducing a new dependency, check whether the existing stack already provides an appropriate solution. Do not add dependencies without a clear technical justification.

Use the project's existing package manager, scripts, dependency versions, and configuration. Do not replace tools or modify their configuration without a concrete reason.

## 3. Architecture and Design Principles

The project follows these architectural principles and patterns:

- Hexagonal Architecture (Ports and Adapters).
- Clean Architecture.
- Domain-Driven Design (DDD).
- SOLID principles.
- Repository Pattern.

### Architectural Rules

- Preserve the separation of concerns between domain, application, infrastructure, and HTTP presentation layers.
- Keep business rules independent of NestJS, Prisma, HTTP, and other infrastructure-specific technologies whenever the existing architecture permits.
- Respect dependency direction: inner layers must not depend on outer layers or infrastructure implementations.
- Use abstractions at architectural boundaries where dependencies must be inverted.
- Keep modules cohesive and minimize unnecessary coupling between them.
- Reuse established project abstractions and patterns before introducing new ones.
- Do not introduce abstractions, interfaces, design patterns, or additional layers without a concrete architectural benefit.
- Do not bypass existing architectural boundaries for convenience.
- Do not move responsibilities between layers or modules without understanding the existing design and the impact of the change.
- When a requested implementation conflicts with the established architecture, explain the conflict and ask for clarification before making a significant architectural change.

## 4. Directory Structure

Follow the existing directory structure and conventions.

- `src/`: Application source code.
  - `src/infra/database/`: Database infrastructure and related implementations.
  - `src/application/errors/`: Shared or application-level custom errors.
  - `src/http/errors/`: HTTP-layer custom errors and related abstractions.
  - `src/modules/`: Feature modules and their associated layers.
  - `src/shared/`: Shared code used across modules.
- `generated/`: Automatically generated Prisma Client, located at `generated/prisma/`.
- `prisma/`: Prisma schema and database migrations.
- `test/`: End-to-end test files and related configuration.

Before creating, moving, or renaming files, inspect the relevant module and follow its established internal structure.

Do not place feature-specific business logic in `src/shared/` merely to make it accessible to multiple modules. Shared code must represent genuinely reusable concepts.

Never manually modify generated Prisma Client files. Modify the schema or generation configuration when necessary and regenerate the client using the project's established workflow.

## 5. Use Cases

### 5.1. Responsibilities and Structure

- All application business operations and their associated business rules must be orchestrated through use cases.
- Create use cases in the respective module's `use-cases/` directory, following the existing module structure.
- Every use case MUST be a class with a single public `execute` entry point.
- Use case names MUST start with a verb and clearly describe the operation being performed.
- Keep use cases focused on one application operation. Avoid combining unrelated responsibilities in a single use case.
- Use cases must not depend directly on HTTP request objects, controllers, HTTP DTOs, or Prisma-specific types.

### 5.2. Input Types

- Every use case MUST receive a typed input defined by an interface named `UseCaseInput`.
- Never use an HTTP DTO as a use case input.
- Define input types in the appropriate application types directory, following the module's established conventions.
- Do not couple use cases to transport-specific validation or serialization concerns.

### 5.3. Output Types

- Every use case MUST return a domain entity, a list of domain entities, or `void`.
- Use cases MUST NOT return Prisma models, raw database records, HTTP response DTOs, or presenter-specific output structures.
- Controllers are responsible for applying the presenter to the use-case result. A use case MUST NOT call a presenter.
- Do not create an `UseCaseOutput` interface to wrap a domain entity, and do not wrap the result in an object with a single key; the controller builds the response envelope (`{ diet }`, `{ diets }`).
- Define an output interface named `UseCaseOutput`, under the respective module's `application/types/` directory, only when the operation legitimately returns application-level data that is not a domain entity.
- A use case whose result the controller does not use (because the route answers `204 No Content`) MUST return `void`.
- Delegate HTTP response formatting and presentation-specific transformations to the appropriate presenter under `http/presenters/`.
- Keep application output types independent of the HTTP response format and database representation.
- Modules not yet migrated to this convention still return `UseCaseOutput` interfaces. Follow this section for new use cases and when refactoring an existing one; do not migrate unrelated modules as part of another task. Reference implementations: `diet`, `workout/workout-plan` and `workout/workout-set-type`.

### 5.4. Repository Access

- Whenever a use case requires database access, it MUST interact with the database through the appropriate repository abstraction.
- Repository abstractions MUST follow the existing project convention of abstract repository classes.
- Use cases MUST NOT access Prisma Client or database infrastructure directly.
- Infrastructure repositories MUST implement their corresponding repository abstractions.
- Repository implementations MUST NOT expose raw Prisma records directly to application or domain layers.
- Use mappers to translate between persistence models and the application or domain representations expected by repository contracts.
- Keep database-specific transformations inside the infrastructure boundary whenever possible.
- Avoid unnecessary mapping layers when the existing data representation already matches the required contract and no meaningful boundary transformation is needed.

### 5.5. Error Handling

- NEVER expose native NestJS exceptions directly from application or domain business logic.
- Reuse the project's existing custom errors under `src/application/errors/` and `src/http/errors/` when appropriate.
- If an appropriate error does not exist, create a custom error consistent with the existing conventions and the layer in which it originates.
- Keep business errors independent of HTTP status codes and NestJS exception classes whenever the architecture permits.
- Translate application or domain errors into appropriate HTTP responses at the HTTP boundary, using the project's existing error-handling mechanism.
- Do not swallow exceptions, replace meaningful errors with generic ones, or expose internal implementation details to clients.
- Preserve the original cause when wrapping unexpected infrastructure errors, following the existing error-handling conventions.

## 6. Database and Persistence

- Treat PostgreSQL as the persistent data store and Prisma as the current ORM.
- Follow the existing Prisma schema conventions, relation modeling, constraints, indexes, and migration workflow.
- Database schema changes MUST be accompanied by the appropriate Prisma migration when required.
- Never edit an already-applied migration to change database history. Create a new migration instead.
- Do not execute destructive database operations, reset databases, or discard data without explicit authorization.
- Do not modify database records manually as part of a task unless explicitly requested and authorized.
- Keep persistence concerns inside the infrastructure layer and preserve repository contracts when changing the schema or database implementation.

## 7. Validation and Testing

- Follow the existing validation conventions and keep transport-level validation separate from business-rule enforcement.
- Use Jest for unit and integration tests and Supertest for HTTP-level integration or end-to-end tests, according to the existing test structure.
- Add or update tests when implementing features, fixing bugs, changing business rules, or modifying behavior.
- Test business rules at the appropriate application or domain boundary.
- Test repository implementations and HTTP endpoints at their respective boundaries when the change warrants it.
- Prefer targeted tests relevant to the change before running the entire suite.
- Never claim that tests pass unless they were actually executed and their results were verified.
- If tests cannot run, report the reason and distinguish verified behavior from unverified assumptions.
- Do not weaken, delete, or bypass tests merely to make a change pass. Update assertions only when the intended behavior has legitimately changed.

## 8. Code Quality and Conventions

- Follow the project's existing naming conventions, formatting, linting, and TypeScript configuration.
- Use Biome and the configured project scripts for formatting and static checks.
- Respect the existing Lefthook configuration and Git hooks.
- Prefer simple, explicit, maintainable solutions over unnecessary complexity.
- Avoid `any`, unsafe type assertions, duplicated business rules, and unnecessary suppression of compiler or linter errors.
- Do not introduce unrelated refactoring or formatting changes into a task.
- Do not silently alter existing behavior outside the requested scope.
- Inspect existing implementations before adding new utilities, services, abstractions, or dependencies.

## 9. API Documentation

- Swagger UI is available at `/docs` when the API server is running on port `4949`.
- Keep API documentation consistent with the actual HTTP contracts, DTOs, authentication requirements, and response structures.
- Update Swagger decorators and related documentation when an API change affects the documented contract.
- Do not use HTTP DTOs as application-layer types merely because they are already documented in Swagger.

## 10. Modifications to These Rules

- Whenever an important architectural, technological, or structural change conflicts with these rules, or requires updating them, ASK the user whether these rules should be updated.
- Do not silently rewrite, remove, or weaken an established project rule.
- Do not assume that a one-off implementation decision changes the project's general conventions.
- When a new pattern is introduced, determine whether it is a local exception or a new project-wide standard before proposing a rule update.
- Keep any approved rule changes consistent with the project's actual implementation.
- Never modify this document merely to justify an implementation that violates an existing rule.

## 11. General Decision-Making Principles

- Understand the relevant code and architecture before implementing a change.
- Prefer the smallest complete solution that satisfies the requirement.
- Preserve backward compatibility unless breaking changes are explicitly requested or necessary and approved.
- Ask for clarification when a missing requirement materially affects the design, behavior, data integrity, or public API contract.
- Do not ask unnecessary questions when the intended behavior can be established from the request and the existing codebase.
- Clearly communicate significant trade-offs, limitations, and deviations from established conventions.
- Never claim to have inspected, modified, executed, or verified something that was not actually inspected, modified, executed, or verified.