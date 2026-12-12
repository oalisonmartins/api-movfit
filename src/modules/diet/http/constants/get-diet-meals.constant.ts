import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_DIET_MEALS_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["DIET_NOT_FOUND"],
} satisfies ErrorCodesByStatus
