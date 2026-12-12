import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DELETE_RECIPE_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["RECIPE_NOT_FOUND"],
  409: ["RECIPE_IN_USE"],
} satisfies ErrorCodesByStatus
