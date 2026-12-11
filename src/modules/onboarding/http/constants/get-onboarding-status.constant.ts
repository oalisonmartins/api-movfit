import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_ONBOARDING_STATUS_ERRORS = {
  404: ["USER_NOT_FOUND"],
} satisfies ErrorCodesByStatus
