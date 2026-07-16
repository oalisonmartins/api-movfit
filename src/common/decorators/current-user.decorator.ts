import type { ExecutionContext } from '@nestjs/common'
import { createParamDecorator, UnauthorizedException } from '@nestjs/common'
import type { FastifyRequest } from 'fastify'

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<FastifyRequest>()
  const user = request.user

  if (!user) {
    throw new UnauthorizedException({
      message: 'Usuário não autenticado',
      code: 'UNAUTHENTICATED_USER',
    })
  }

  return user
})
