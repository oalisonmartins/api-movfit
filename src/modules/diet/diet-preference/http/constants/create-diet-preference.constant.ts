import type { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const CREATE_DIET_PREFERENCE_ERRORS = {
  400: ["HTTP_ERROR"],
  409: ["DIET_PREFERENCE_ALREADY_EXISTS"],
} satisfies ErrorCodesByStatus
