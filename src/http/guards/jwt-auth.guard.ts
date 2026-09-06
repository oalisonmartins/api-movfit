import { ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { AuthGuard } from "@nestjs/passport"
import { FastifyRequest } from "fastify"
import { ExpiredJsonWebTokenError } from "src/application/errors/expired-json-web-token.error"
import { InvalidJsonWebTokenError } from "src/application/errors/invalid-json-web-token.error"
import { UnauthenticatedUserError } from "src/application/errors/unauthenticated-user.error"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
import type { AuthUser } from "src/modules/auth/types/auth-user.type"
import { RequestContextService } from "src/shared/context/request-context.service"

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(
    private readonly reflector: Reflector,
    private readonly requestContext: RequestContextService,
  ) {
    super()
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic) {
      return true
    }

    await super.canActivate(context)

    const request = context.switchToHttp().getRequest<FastifyRequest>()
    const user = request.user

    if (!user) {
      throw new UnauthenticatedUserError()
    }

    this.requestContext.setUserId(user.id)

    return true
  }

  override handleRequest<TUser extends AuthUser>(
    err: Error | null,
    user: TUser | false,
    info: JsonWebTokenError | TokenExpiredError | Error | null,
  ): TUser {
    if (err || !user) {
      if (info instanceof TokenExpiredError) {
        throw new ExpiredJsonWebTokenError()
      }

      if (info instanceof JsonWebTokenError) {
        throw new InvalidJsonWebTokenError()
      }

      throw new UnauthenticatedUserError()
    }

    return user
  }
}
