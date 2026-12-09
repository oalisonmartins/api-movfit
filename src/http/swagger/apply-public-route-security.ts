import type { OpenAPIObject } from "@nestjs/swagger"
import { PUBLIC_OPERATION_EXTENSION } from "src/modules/auth/http/decorators/is-public.decorator"

const isPublicOperation = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && PUBLIC_OPERATION_EXTENSION in value

export const applyPublicRouteSecurity = (document: OpenAPIObject): OpenAPIObject => {
  for (const pathItem of Object.values(document.paths)) {
    for (const operation of Object.values(pathItem)) {
      if (!isPublicOperation(operation)) continue

      delete operation[PUBLIC_OPERATION_EXTENSION]
      operation.security = []
    }
  }

  return document
}
