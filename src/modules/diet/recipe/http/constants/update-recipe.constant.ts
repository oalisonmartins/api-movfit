import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPDATE_RECIPE_ERRORS = {
  400: ["HTTP_ERROR", "UPLOADED_IMAGE_NOT_OWNED"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
  409: ["DUPLICATED_FOOD_INTO_RECIPE"],
} satisfies ErrorCodesByStatus
