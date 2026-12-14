import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const RESTORE_EXERCISE_API_OPERATION = {
  summary: "Volta a sugerir um exercício rejeitado",
  description: "Idempotente: responde 204 mesmo se o exercício não estava rejeitado.",
} satisfies ApiOperationOptions

export const RESTORE_EXERCISE_ERRORS = {
  400: ["HTTP_ERROR"],
} satisfies ErrorCodesByStatus
