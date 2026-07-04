import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common'

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest()
  const user = request.user

  if (!user) {
    throw new UnauthorizedException({
      message: 'Usuário não autenticado',
      code: 'UNAUTHORIZED',
    })
  }

  return user
})
