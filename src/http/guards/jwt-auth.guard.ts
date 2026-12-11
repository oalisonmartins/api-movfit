import { ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { AuthGuard } from "@nestjs/passport"
import { FastifyRequest } from "fastify"
import { ExpiredJwtError } from "src/application/errors/expired-jwt.error"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { UnauthenticatedUserError } from "src/application/errors/unauthenticated-user.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
import { RequestContextService } from "src/shared/context/request-context.service"
import { AuthUser } from "../types/auth-user.type"

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(
    private readonly reflector: Reflector,
    private readonly requestContext: RequestContextService,
  ) {
    super()
  }

  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic) {
      return true
    }

    const isAuthenticated = await super.canActivate(context)

    if (!isAuthenticated) {
      return false
    }

    const request = context.switchToHttp().getRequest<FastifyRequest>()
    const user = request?.user

    if (!user) {
      throw new UnauthenticatedUserError()
    }

    this.requestContext.setUserId(user.id)

    return true
  }

  override handleRequest<TUser extends AuthUser>(
    err: unknown,
    user: TUser | false | null | undefined,
    info: unknown,
  ): TUser {
    if (err instanceof UserNotFoundError) {
      throw new UnauthenticatedUserError()
    }

    if (err) {
      throw err
    }

    if (info instanceof TokenExpiredError) {
      throw new ExpiredJwtError()
    }

    if (info instanceof JsonWebTokenError) {
      throw new InvalidJwtError()
    }

    if (!user) {
      throw new UnauthenticatedUserError()
    }

    return user
  }
}
