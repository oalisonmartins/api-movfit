import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_PROFILE_ERRORS = {
  404: ["PROFILE_NOT_FOUND"],
} satisfies ErrorCodesByStatus
