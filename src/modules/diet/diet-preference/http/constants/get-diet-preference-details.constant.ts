import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_DIET_PREFERENCE_DETAILS_ERRORS = {
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
