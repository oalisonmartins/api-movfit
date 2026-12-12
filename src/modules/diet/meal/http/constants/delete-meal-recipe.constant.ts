import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DELETE_MEAL_RECIPE_ERRORS = {
  400: ["EMPTY_MEAL", "HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["MEAL_NOT_FOUND", "MEAL_RECIPE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
