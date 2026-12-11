import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPDATE_PROFILE_ERRORS = {
  400: ["HTTP_ERROR", "INVALID_BIRTH_DATE", "INVALID_HEIGHT", "INVALID_TARGET_DATE", "INVALID_WEIGHT"],
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
