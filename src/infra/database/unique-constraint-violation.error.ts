import { ConflictError } from "src/shared/errors/conflict.error"

export class UniqueConstraintViolationError extends ConflictError {
  readonly code = "UNIQUE_CONSTRAINT_VIOLATION"

  constructor(
    readonly constraint: string,
    cause: unknown,
  ) {
    super("Registro já existe ou conflita com outro.", { cause })
  }
}
