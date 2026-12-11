import { applyDecorators, HttpStatus, SetMetadata } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { ApiResponse } from "@nestjs/swagger"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
import { SKIP_ONBOARDING_KEY } from "./skip-onboarding.decorator"
import { SKIP_THROTTLE_KEY } from "./skip-throttle.decorator"

const reflector = new Reflector()

export const API_ERROR_RESPONSES_FLAGS_KEY = "api_error_responses_flags" as const

const ERROR_TYPES_BY_STATUS = {
  [HttpStatus.BAD_REQUEST]: "BAD_REQUEST",
  [HttpStatus.UNAUTHORIZED]: "UNAUTHORIZED",
  [HttpStatus.FORBIDDEN]: "FORBIDDEN",
  [HttpStatus.NOT_FOUND]: "NOT_FOUND",
  [HttpStatus.CONFLICT]: "CONFLICT",
  [HttpStatus.TOO_MANY_REQUESTS]: "TOO_MANY_REQUESTS",
  [HttpStatus.INTERNAL_SERVER_ERROR]: "INTERNAL_SERVER_ERROR",
  [HttpStatus.SERVICE_UNAVAILABLE]: "SERVICE_UNAVAILABLE",
} as const

type ErrorStatus = keyof typeof ERROR_TYPES_BY_STATUS

export type ErrorCodesByStatus = Partial<Record<ErrorStatus, readonly string[]>>

export interface ApiErrorResponsesFlags {
  public: boolean
  skipOnboarding: boolean
  skipThrottle: boolean
}

const AUTHENTICATION_ERROR_CODES = ["EXPIRED_JWT", "INVALID_JWT", "REVOKED_JWT", "UNAUTHENTICATED_USER"] as const

function getGlobalErrors(options: ApiErrorResponsesFlags): ErrorCodesByStatus {
  const errors: ErrorCodesByStatus = {
    [HttpStatus.INTERNAL_SERVER_ERROR]: ["UNKNOWN_SERVER_ERROR"],
  }

  if (!options.public) {
    errors[HttpStatus.UNAUTHORIZED] = AUTHENTICATION_ERROR_CODES
    errors[HttpStatus.NOT_FOUND] = ["USER_NOT_FOUND"]

    if (!options.skipOnboarding) {
      errors[HttpStatus.FORBIDDEN] = ["INCOMPLETE_ONBOARDING"]
    }
  }

  if (!options.skipThrottle) {
    errors[HttpStatus.TOO_MANY_REQUESTS] = ["RATE_LIMIT_EXCEEDED"]
  }

  return errors
}

function isErrorStatus(status: number): status is ErrorStatus {
  return Object.hasOwn(ERROR_TYPES_BY_STATUS, status)
}

export function ApiErrorResponses(errors: ErrorCodesByStatus = {}): MethodDecorator {
  return (target, propertyKey, descriptor) => {
    const handler = descriptor.value

    if (typeof handler !== "function") {
      throw new TypeError("ApiErrorResponses must be applied to a method")
    }

    const flags: ApiErrorResponsesFlags = {
      public: reflector.get<boolean>(IS_PUBLIC_KEY, handler) === true,
      skipOnboarding: reflector.get<boolean>(SKIP_ONBOARDING_KEY, handler) === true,
      skipThrottle: reflector.get<boolean>(SKIP_THROTTLE_KEY, handler) === true,
    }

    const globalErrors = getGlobalErrors(flags)

    const responses = Object.keys(ERROR_TYPES_BY_STATUS).flatMap(key => {
      const status = Number(key)

      if (!isErrorStatus(status)) {
        return []
      }

      const codes = [...new Set([...(globalErrors[status] ?? []), ...(errors[status] ?? [])])]

      if (!codes.length) {
        return []
      }

      return ApiResponse({
        status,
        description: codes.join(", "),
        schema: {
          type: "object",
          required: ["error", "status", "message", "code"],
          properties: {
            error: {
              type: "string",
              example: ERROR_TYPES_BY_STATUS[status],
            },
            status: {
              type: "integer",
              example: status,
            },
            message: {
              type: "string",
            },
            code: {
              type: "string",
              enum: codes,
            },
          },
        },
      })
    })

    applyDecorators(...responses, SetMetadata(API_ERROR_RESPONSES_FLAGS_KEY, flags))(target, propertyKey, descriptor)
  }
}
