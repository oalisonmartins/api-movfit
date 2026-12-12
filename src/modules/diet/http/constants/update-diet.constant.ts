import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPDATE_DIET_ERRORS = {
  400: ["EMPTY_MEAL", "HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["DIET_NOT_FOUND", "FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
  409: [
    "DUPLICATED_FOOD_INTO_MEAL",
    "DUPLICATED_FOOD_INTO_RECIPE",
    "DUPLICATED_MEAL_NAME",
    "DUPLICATED_RECIPE_INTO_MEAL",
    "MEAL_TIME_CONFLICT",
  ],
} satisfies ErrorCodesByStatus
