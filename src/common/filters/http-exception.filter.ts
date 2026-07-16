import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common'
import { FastifyReply } from 'fastify'
import { ErrorResponse, PayloadErrorResponse } from 'src/common/types/error-response.types'

const ERROR_TYPES_BY_STATUS: Record<number, string> = {
  400: 'Requisição inválida',
  401: 'Não autorizado',
  403: 'Acesso negado',
  404: 'Não encontrado',
  409: 'Conflito',
  422: 'Entidade não processável',
  500: 'Erro interno do servidor',
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const response = http.getResponse<FastifyReply>()

    const { status, message, code } = this.resolve(exception)

    return response.status(status).send({
      error: ERROR_TYPES_BY_STATUS[status] ?? 'Error',
      status,
      message,
      code,
    })
  }

  private resolve(exception: unknown): Omit<ErrorResponse, 'error'> {
    if (exception instanceof HttpException) {
      const rawResponse = exception.getResponse()
      const payload: PayloadErrorResponse =
        typeof rawResponse === 'string'
          ? { message: rawResponse, code: 'HTTP_ERROR' }
          : (rawResponse as PayloadErrorResponse)

      return {
        status: exception.getStatus(),
        message: payload.message ?? 'Erro inesperado',
        code: payload.code ?? 'UNEXPECTED_ERROR',
      }
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Erro desconhecido no servidor',
      code: 'UNKNOWN_SERVER_ERROR',
    }
  }
}
