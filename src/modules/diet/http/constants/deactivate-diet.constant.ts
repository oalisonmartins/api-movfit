import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DEACTIVATE_DIET_ERRORS = {
  404: ["ACTIVE_DIET_NOT_FOUND"],
} satisfies ErrorCodesByStatus
