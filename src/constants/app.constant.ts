import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const APP_CONTROLLER_ERRORS = {
  503: ["SERVICE_UNAVAILABLE"],
} satisfies ErrorCodesByStatus
