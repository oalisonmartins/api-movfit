import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const EXPORT_USER_DATA_ERRORS = {
  404: ["USER_NOT_FOUND"],
} satisfies ErrorCodesByStatus

export const EXPORT_USER_DATA_API_OPERATION = {
  summary: "Exporta todos os dados do usuário em JSON",
  description:
    "Conta, perfil, preferências, peso, medidas, hidratação, alimentação, dietas, receitas, planos, sessões de treino e tipos de série personalizados. Medidas no sistema métrico, como gravadas.",
} satisfies ApiOperationOptions
