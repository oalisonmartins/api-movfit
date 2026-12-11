import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DELETE_HEALTH_PROFILE_ERRORS = {
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
