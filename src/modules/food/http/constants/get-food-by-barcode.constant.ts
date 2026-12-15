import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_FOOD_BY_BARCODE_API_OPERATION = {
  summary: "Busca um alimento pelo código de barras",
  description:
    "Procura no banco e, se não houver, na Open Food Facts. O produto encontrado lá é salvo com source OPENFOODFACTS e devolvido com id.",
} satisfies ApiOperationOptions

export const GET_FOOD_BY_BARCODE_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["FOOD_NOT_FOUND_BY_BARCODE"],
  500: ["FOOD_CATALOG_UNAVAILABLE"],
} satisfies ErrorCodesByStatus
