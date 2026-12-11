import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DEACTIVATE_DIET_ERRORS = {
  400: ["HTTP_ERROR"],
  404: ["DIET_NOT_FOUND"],
} satisfies ErrorCodesByStatus
