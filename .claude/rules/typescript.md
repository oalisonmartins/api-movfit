---
paths:
  - "**/*.ts"
---

# TypeScript and Coding Standards

- **Type safety:** NEVER use `any`; use `unknown` and narrow. No unsafe assertions, suppression directives, or weakened compiler settings. Type public APIs and layer boundaries explicitly; infer elsewhere.
- **Type contracts:** `interface` for object contracts; `type` for unions, intersections, and other type expressions. HTTP DTOs stay separate from application and domain contracts.
- **Naming:** `kebab-case` files, `PascalCase` types and classes, `camelCase` variables and functions. Descriptive verbs for functions, predicates for booleans.
- **Exports:** Named exports unless a framework or integration requires default. Utils and validators: one exported function per file.
- **Functions:** Arrow functions for callbacks and function expressions; method syntax in classes. Keep them focused, return early, and use a descriptive input object over more than two related positional parameters.
- **Collections:** Prefer array methods and immutable transformations when clearer; use loops when control flow, async work, or performance justify them. Avoid unnecessary mutation.
- **Dates:** Prefer native APIs and existing utils; add a date library only when complexity or correctness demands it. Handle timezones, locales, and calendar semantics explicitly.
- **Validation and errors:** Validate untrusted data at runtime. Handle nullable values and invalid states deliberately. NEVER swallow errors, hide failures, or leave promises unintentionally unhandled.
- **Consistency:** Follow existing architecture, module structure, naming, abstractions, and tooling. Prefer simplicity, correctness, and maintainability; avoid unnecessary abstractions, dependencies, and unrelated refactoring. Ask before introducing conflicting patterns, changing layer boundaries, or changing project-wide standards.
