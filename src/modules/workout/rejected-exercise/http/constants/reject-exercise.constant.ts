import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const REJECT_EXERCISE_API_OPERATION = {
  summary: "Marca um exercício como rejeitado pelo usuário",
  description: "Idempotente: rejeitar de novo só atualiza o nome. Exercícios rejeitados não são sugeridos.",
} satisfies ApiOperationOptions

export const REJECT_EXERCISE_API_ERRORS = {
  400: ["HTTP_ERROR"],
} satisfies ErrorCodesByStatus
