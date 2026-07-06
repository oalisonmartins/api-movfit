import { ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt";
import { AuthGuard } from "@nestjs/passport";
import { FastifyRequest } from "fastify";
import type { AuthenticatedUser } from "src/modules/auth/types/authenticated-user.type";

import { RequestContextService } from "../services/request-context.service";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private readonly requestContext: RequestContextService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context);

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const user = request.user;

    this.requestContext.setUserId(user!.id);

    return true;
  }

  override handleRequest<TUser extends AuthenticatedUser>(
    err: Error | null,
    user: TUser | false,
    info: JsonWebTokenError | TokenExpiredError | Error | null
  ): TUser {
    if (err || !user) {
      if (info instanceof TokenExpiredError) {
        throw new UnauthorizedException({
          message: "Seu token expirou",
          code: "EXPIRED_TOKEN",
        });
      }

      if (info instanceof JsonWebTokenError) {
        throw new UnauthorizedException({
          message: "Seu token é inválido",
          code: "INVALID_TOKEN",
        });
      }

      throw new UnauthorizedException({
        message: "Usuário não autenticado.",
        code: "UNAUTHENTICATED_USER",
      });
    }

    return user;
  }
}
