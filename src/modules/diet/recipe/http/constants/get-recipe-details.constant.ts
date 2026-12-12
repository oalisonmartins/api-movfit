import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_RECIPE_DETAILS_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["RECIPE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
