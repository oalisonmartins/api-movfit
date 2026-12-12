import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_RECIPES_DETAILS_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
