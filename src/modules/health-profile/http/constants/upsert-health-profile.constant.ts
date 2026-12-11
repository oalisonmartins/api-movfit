import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPSERT_HEALTH_PROFILE_ERRORS = {
  400: ["FLUID_RESTRICTION_OUT_OF_RANGE", "HEALTH_DATA_CONSENT_REQUIRED", "HTTP_ERROR", "INVALID_PREGNANCY_DUE_DATE"],
  403: ["INCOMPLETE_ACCOUNT"],
} satisfies ErrorCodesByStatus
