import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_DIET_DETAILS_ERRORS = {
  400: ["HTTP_ERROR"],
  404: ["DIET_NOT_FOUND"],
} satisfies ErrorCodesByStatus
