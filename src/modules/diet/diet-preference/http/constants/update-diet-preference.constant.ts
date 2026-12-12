import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPDATE_DIET_PREFERENCE_ERRORS = {
  400: ["HTTP_ERROR"],
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
