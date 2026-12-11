import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"
import { BODY_MEASUREMENT_SITES } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"

export const MAX_ACCEPTED_MEASUREMENTS = BODY_MEASUREMENT_SITES.length satisfies number

export const COMPLETE_ONBOARDING_ERRORS = {
  400: [
    "DUPLICATED_MEASURED_MUSCLE",
    "HTTP_ERROR",
    "INCONSISTENT_AVAILABLE_DAYS_PER_WEEK",
    "INVALID_AVAILABLE_WEEK_DAYS",
    "INVALID_BIRTH_DATE",
    "INVALID_HEIGHT",
    "INVALID_TARGET_DATE",
    "INVALID_WEIGHT",
    "MEASUREMENT_VALUE_OUT_OF_RANGE",
  ],
  404: ["USER_NOT_FOUND"],
  409: ["ONBOARDING_ALREADY_COMPLETED"],
} satisfies ErrorCodesByStatus
