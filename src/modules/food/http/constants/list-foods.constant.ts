import { ApiOperationOptions } from "@nestjs/swagger"
import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const LIST_FOODS_API_OPERATION = {
  summary: "Busca alimentos pelo nome",
  description:
    "Busca no banco (TACO, Open Food Facts e alimentos já salvos da USDA) ignorando acentos. Na primeira página, se faltar resultado e o termo tiver 3 letras ou mais, completa com a USDA FoodData Central e salva os alimentos com source USDA.",
} satisfies ApiOperationOptions

export const LIST_FOODS_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  500: ["FOOD_CATALOG_UNAVAILABLE"],
} satisfies ErrorCodesByStatus
