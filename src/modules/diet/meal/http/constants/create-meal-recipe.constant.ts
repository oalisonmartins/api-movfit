import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const CREATE_MEAL_RECIPE_ERRORS = {
  400: ["HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["FOOD_NOT_FOUND", "MEAL_NOT_FOUND", "RECIPE_NOT_FOUND"],
  409: ["ARCHIVED_RECIPE", "DUPLICATED_FOOD_INTO_RECIPE", "DUPLICATED_RECIPE_INTO_MEAL"],
} satisfies ErrorCodesByStatus
