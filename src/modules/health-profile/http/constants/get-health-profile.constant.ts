import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_HEALTH_PROFILE_ERRORS = {
  403: ["INCOMPLETE_ACCOUNT"],
  404: ["HEALTH_PROFILE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
