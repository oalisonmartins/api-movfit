import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from "@nestjs/common"
import { AuthorizationError } from "src/shared/errors/authorization.error"
import { BadRequestError } from "src/shared/errors/bad-request.error"
import { ConflictError } from "src/shared/errors/conflict.error"
import { NotFoundError } from "src/shared/errors/not-found.error"
import { TooManyRequestsError } from "src/shared/errors/too-many-requests.error"
import { UnauthorizedError } from "src/shared/errors/unauthorized.error"
import { mapPrismaUniqueViolation } from "../../infra/database/map-prisma-unique-violation"
import { AppError } from "../../shared/errors/app.error"
import { ErrorResponse } from "../types/error-response.types"

const ERROR_TYPES_BY_STATUS: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "UNPROCESSABLE_ENTITY",
  429: "TOO_MANY_REQUESTS",
  500: "INTERNAL_SERVER_ERROR",
}

interface ResolvedError {
  status: number
  message: string
  code: string
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const response = http.getResponse()

    const error = this.resolve(exception)

    if (error.status >= 500) {
      this.logger.error(error.code, this.describeCause(exception))
    }

    return response.status(error.status).send({
      error: this.getErrorType(error.status),
      status: error.status,
      message: error.message,
      code: error.code,
    })
  }

  // Stack and cause only: the request body and user data are never logged.
  private describeCause(exception: unknown): string {
    if (!(exception instanceof Error)) return String(exception)

    const cause = exception.cause instanceof Error ? exception.cause.stack : exception.cause

    return [exception.stack, cause === undefined ? undefined : `Caused by: ${String(cause)}`].filter(Boolean).join("\n")
  }

  private getErrorType(status: number) {
    return ERROR_TYPES_BY_STATUS[status] ?? "UNKNOWN_ERROR"
  }

  private resolveAppError(exception: AppError): ResolvedError {
    if (exception instanceof AuthorizationError) {
      return {
        status: 403,
        message: exception.message,
        code: exception.code,
      }
    }

    if (exception instanceof UnauthorizedError) {
      return {
        status: 401,
        message: exception.message,
        code: exception.code,
      }
    }

    if (exception instanceof BadRequestError) {
      return {
        status: 400,
        message: exception.message,
        code: exception.code,
      }
    }

    if (exception instanceof ConflictError) {
      return {
        status: 409,
        message: exception.message,
        code: exception.code,
      }
    }

    if (exception instanceof NotFoundError) {
      return {
        status: 404,
        message: exception.message,
        code: exception.code,
      }
    }

    if (exception instanceof TooManyRequestsError) {
      return {
        status: 429,
        message: exception.message,
        code: exception.code,
      }
    }

    return {
      status: 500,
      message: exception.message,
      code: exception.code,
    }
  }

  private resolveHttpException(exception: HttpException): ResolvedError {
    const response = exception.getResponse()

    if (typeof response === "string") {
      return {
        status: exception.getStatus(),
        message: response,
        code: "HTTP_ERROR",
      }
    }

    const payload = response as Record<string, unknown>

    return {
      status: exception.getStatus(),
      message: this.resolveMessage(payload.message),
      code: typeof payload.code === "string" ? payload.code : "HTTP_ERROR",
    }
  }

  private resolveMessage(message: unknown): string {
    if (typeof message === "string") {
      return message
    }

    if (Array.isArray(message)) {
      return message.join("; ")
    }

    return "Erro inesperado"
  }

  private resolve(exception: unknown): ErrorResponse {
    if (exception instanceof AppError) {
      return this.resolveAppError(exception)
    }

    if (exception instanceof HttpException) {
      return this.resolveHttpException(exception)
    }

    const uniqueViolation = mapPrismaUniqueViolation(exception)

    if (uniqueViolation) {
      this.logger.warn(`Unique constraint violated: ${uniqueViolation.constraint}`)

      return this.resolveAppError(uniqueViolation)
    }

    return {
      status: 500,
      message: "Erro desconhecido no servidor",
      code: "UNKNOWN_SERVER_ERROR",
    }
  }
}
