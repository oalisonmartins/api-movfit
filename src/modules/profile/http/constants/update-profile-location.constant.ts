import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const UPDATE_PROFILE_LOCATION_ERRORS = {
  400: ["HTTP_ERROR"],
  404: ["PROFILE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
