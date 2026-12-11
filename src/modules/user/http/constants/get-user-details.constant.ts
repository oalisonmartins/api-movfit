import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_USER_DETAILS_ERRORS = {
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["USER_NOT_FOUND"],
} satisfies ErrorCodesByStatus
