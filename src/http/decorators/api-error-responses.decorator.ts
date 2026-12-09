import { applyDecorators } from "@nestjs/common"
import { ApiResponse } from "@nestjs/swagger"

export type ErrorCodesByStatus = Partial<Record<number, string[]>>

interface ApiErrorResponsesOptions {
  public?: boolean
  skipOnboarding?: boolean
  skipThrottle?: boolean
}

const ERROR_TYPES_BY_STATUS: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  429: "TOO_MANY_REQUESTS",
  500: "INTERNAL_SERVER_ERROR",
}

// Mirrors what the global guards and the exception filter add to every route.
function withGlobalErrors(errors: ErrorCodesByStatus, options: ApiErrorResponsesOptions): ErrorCodesByStatus {
  const global: ErrorCodesByStatus = { 500: ["UNKNOWN_SERVER_ERROR"] }

  if (!options.public) {
    global[401] = ["EXPIRED_JWT", "INVALID_JWT", "REVOKED_JWT", "UNAUTHENTICATED_USER"]
    global[404] = ["USER_NOT_FOUND"]
  }

  if (!options.skipOnboarding) global[403] = ["INCOMPLETE_ONBOARDING"]
  if (!options.skipThrottle) global[429] = ["RATE_LIMIT_EXCEEDED"]

  const merged: ErrorCodesByStatus = {}

  for (const source of [global, errors]) {
    for (const [status, codes] of Object.entries(source)) {
      merged[Number(status)] = [...new Set([...(merged[Number(status)] ?? []), ...(codes ?? [])])]
    }
  }

  return merged
}

export function ApiErrorResponses(errors: ErrorCodesByStatus = {}, options: ApiErrorResponsesOptions = {}) {
  const responses = Object.entries(withGlobalErrors(errors, options)).map(([status, codes = []]) =>
    ApiResponse({
      status: Number(status),
      description: codes.join(", "),
      schema: {
        type: "object",
        required: ["error", "status", "message", "code"],
        properties: {
          error: { type: "string", example: ERROR_TYPES_BY_STATUS[Number(status)] ?? "UNKNOWN_ERROR" },
          status: { type: "number", example: Number(status) },
          message: { type: "string" },
          code: { type: "string", enum: codes },
        },
      },
    }),
  )

  return applyDecorators(...responses)
}
