import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const PLAN_DIET_PORTIONS_ERRORS = {
  400: ["HTTP_ERROR", "INVALID_MEAL_RECIPE"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
  409: [
    "DUPLICATED_FOOD_INTO_MEAL",
    "DUPLICATED_FOOD_INTO_RECIPE",
    "DUPLICATED_MEAL_NAME",
    "DUPLICATED_RECIPE_INTO_MEAL",
    "MEAL_TIME_CONFLICT",
  ],
} satisfies ErrorCodesByStatus
