---
description: Apply when writing, modifying, or reviewing TypeScript code, including types, functions, naming, validation, and error handling.
paths:
  - "**/*.ts"
---

# TypeScript and Coding Standards

- **Type safety:** ALWAYS use TypeScript and NEVER use `any`. Prefer `unknown` with proper narrowing. Avoid unsafe assertions, suppression directives, and weakened compiler settings. Explicitly type public APIs and architectural boundaries; prefer inference elsewhere.
- **Exports:** Prefer named exports unless default exports are required by the framework or integration.
- **Functions:** Prefer arrow functions for callbacks and function expressions, and method syntax for class methods. Keep functions focused, use early returns, and prefer descriptive input objects over more than two related positional parameters.
- **Naming:** Use `kebab-case` for filenames, `PascalCase` for types and classes, and `camelCase` for variables and functions. Use descriptive verbs for functions and predicates for booleans.
- **Type contracts:** Prefer `interface` for object contracts and `type` for unions, intersections, and other type expressions. Keep HTTP DTOs separate from application and domain contracts.
- **Collections:** Prefer array methods and immutable transformations when clearer. Use loops when control flow, asynchronous operations, or performance justify them. Avoid unnecessary mutation.
- **Dates:** Prefer native APIs and existing utilities. Introduce date libraries only when justified by complexity or correctness. Handle timezones, locales, and calendar semantics explicitly.
- **Validation and errors:** Validate untrusted data at runtime. Handle nullable values and invalid states deliberately. NEVER swallow errors, conceal failures, or unintentionally leave promises unhandled.
- **Consistency:** Follow existing architecture, naming conventions, and tooling. Prioritize simplicity, correctness, and maintainability. Avoid unnecessary abstractions, dependencies, and unrelated refactoring. Obtain authorization before changing project-wide standards.
