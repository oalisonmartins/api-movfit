import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const DELETE_PROFILE_LOCATION_ERRORS = {
  404: ["PROFILE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
