---
paths:
  - "**/*.ts"
---

# TypeScript and Coding Standards

## 1. Fundamental Principles

- ALWAYS use TypeScript for application code. NEVER introduce JavaScript source files when implementing application functionality.
- NEVER use `any`, including explicit annotations and implicit escape hatches such as `as any`.
- Prefer `unknown` when the type of a value is not known. Narrow and validate the type before using it.
- Avoid unnecessary type assertions, non-null assertions, and suppression directives such as `@ts-ignore`. Use them only when justified and when safer alternatives are impractical.
- ALWAYS prefer named exports over default exports, unless a framework, library, or existing integration requires a default export.
- Prefer explicit, meaningful types at architectural boundaries and public APIs. Avoid redundant annotations when TypeScript can infer the type safely.
- Write code that prioritizes correctness, readability, maintainability, and clear intent over cleverness or excessive abstraction.

## 2. Functions and Methods

- Prefer arrow functions for standalone callbacks, function expressions, and assigned function values.
- Use method syntax for class methods and other constructs where the language or framework expects it. Do not convert class methods into arrow properties solely to satisfy a blanket rule.
- Name functions and methods with verbs or verb phrases that clearly communicate their behavior.
- Prefer early returns and guard clauses over deeply nested conditionals when they improve readability.
- Prefer `map`, `filter`, `reduce`, `some`, `every`, and other appropriate array methods when they express the operation more clearly than an imperative loop.
- Do not replace loops with higher-order functions when doing so makes control flow harder to understand, introduces unnecessary allocations, or harms performance.
- When a function requires more than two logically related parameters, prefer a descriptive options or input object instead of a long positional parameter list.
- Keep functions focused on a single responsibility. Extract smaller functions when doing so improves clarity, reuse, or testability.
- Avoid unnecessary abstractions and helper functions that merely wrap a single operation without adding meaningful value.
- Preserve asynchronous behavior and error propagation explicitly. Do not introduce unawaited promises or silently discard errors.

## 3. Naming Conventions

- Prefer `interface` for object-shaped contracts, including application inputs, outputs, and repository contracts, when declaration merging or extension semantics are appropriate.
- Use `type` for unions, intersections, discriminated unions, mapped types, conditional types, primitives, tuples, and other type expressions that cannot be represented equivalently by an interface.
- Use `kebab-case` for filenames, following the project's established naming conventions. Examples: `auth-client.ts`, `create-user.use-case.ts`.
- Use `PascalCase` for classes, interfaces, enums, and type aliases.
- Use `camelCase` for variables, functions, methods, and object properties.
- Use descriptive names that communicate intent. Avoid ambiguous abbreviations and redundant names.
- Name boolean variables and properties with meaningful predicates, such as `isActive`, `hasPermission`, or `canExecute`, when appropriate.
- Use consistent naming across domain concepts, application contracts, repository abstractions, and HTTP representations.
- Follow established framework conventions when they conflict with a generic naming preference.

## 4. Control Flow and Collections

- Prefer immutable transformations when they make data flow clearer and mutation is unnecessary.
- Use array methods when they naturally express the intended transformation or predicate.
- Use `for...of` when sequential asynchronous operations, early termination, or complex control flow make it the clearer choice.
- Avoid using `reduce` for operations that are more clearly expressed through `map`, `filter`, or a simple loop.
- Avoid unnecessary mutation of shared state and function arguments.
- Handle empty collections, nullable values, and missing data deliberately rather than relying on assumptions.
- Use exhaustive checks for discriminated unions and other closed sets of variants when appropriate.

## 5. Parameters and Object Contracts

- Prefer named input objects when a function has multiple related parameters or when positional arguments would be difficult to interpret.
- Use dedicated interfaces or types for meaningful application contracts rather than passing loosely structured objects.
- Keep contracts focused on the responsibility of the function or operation.
- Avoid creating one-off types for trivial internal expressions when inference is sufficient.
- Do not use HTTP DTOs as substitutes for domain or application contracts.

## 6. Dates and Time

- Prefer native JavaScript and TypeScript date and time capabilities when they adequately satisfy the requirement.
- Before introducing a date-related dependency, check whether the existing runtime APIs and project utilities already provide a correct solution.
- Do not add a date library solely for convenience when the required behavior can be implemented clearly and reliably with native APIs.
- Use an established date library when it provides necessary functionality that would otherwise require complex, error-prone, or difficult-to-maintain custom logic.
- Consider timezone handling, daylight saving time, locale formatting, date-only values, and timestamp semantics explicitly whenever they affect correctness.
- Do not implement custom date parsing, timezone conversion, or calendar arithmetic without understanding the edge cases involved.
- Prefer the project's existing date utilities and conventions to introducing competing implementations.

## 7. Type Safety and Error Handling

- Treat external inputs, network responses, parsed JSON, and other untrusted values as unknown until validated.
- Use the project's established validation and error-handling mechanisms.
- Prefer explicit, narrow types over broad casts or weakened compiler settings.
- Never use a type assertion as a substitute for runtime validation when data is untrusted.
- Preserve meaningful error information and avoid swallowing exceptions.
- Do not introduce generic fallback values that conceal invalid states or failed operations.

## 8. Project Consistency

- Inspect existing code and configuration before introducing new conventions.
- Follow the project's TypeScript compiler settings, formatter, linter, and package scripts.
- Prefer the simplest implementation that satisfies the requirement while respecting established architecture.
- Do not introduce unrelated refactoring or change public behavior without justification.
- When an existing convention conflicts with a rule here, determine whether it is an intentional framework requirement or an inconsistency before changing it.
- Ask the user before making significant changes to established project-wide coding standards.