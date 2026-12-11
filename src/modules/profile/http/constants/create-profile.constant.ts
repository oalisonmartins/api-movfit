import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const CREATE_PROFILE_ERRORS = {
  400: ["HTTP_ERROR", "INVALID_BIRTH_DATE", "INVALID_HEIGHT", "INVALID_TARGET_DATE", "INVALID_WEIGHT"],
  409: ["PROFILE_ALREADY_EXISTS"],
} satisfies ErrorCodesByStatus
