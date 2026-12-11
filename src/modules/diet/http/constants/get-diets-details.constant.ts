import { ErrorCodesByStatus } from "src/http/decorators/api-error-responses.decorator"

export const GET_DIETS_DETAILS_ERRORS = {
  400: ["HTTP_ERROR"],
} satisfies ErrorCodesByStatus
