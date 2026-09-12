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
---

## Regras NestJS

- **SEMPRE** crie repositórios como classes abstratas e **NUNCA** como interfaces injetáveis.

```ts
export abstract class ExampleRepository {
  abstract exampleMethod ()
}
```

- **NUNCA** use as entidades do Prisma, crie as próprias entidades dentro da camada `/domain`

```ts
export interface ExampleEntity {}
```

- **SEMPRE** utilize presenters para tornar os retornos dos use-cases "apresentáveis" e "amigáveis" para o front-end
- **SEMPRE** utilize mappers para mapear e transformar os retornos dos repositories antes de chegar nas mãos dos use-cases
