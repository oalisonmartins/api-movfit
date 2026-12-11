import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DELETE_USER_ERRORS = {
  404: ["USER_NOT_FOUND"],
} satisfies ErrorCodesByStatus

export const DELETE_USER_API_OPERATION = {
  summary: "Exclui a conta do usuário autenticado",
  description:
    "Apaga definitivamente o usuário e todos os dados ligados a ele. Todos os tokens emitidos deixam de valer, porque a autenticação e o refresh procuram o usuário.",
} satisfies ApiOperationOptions
