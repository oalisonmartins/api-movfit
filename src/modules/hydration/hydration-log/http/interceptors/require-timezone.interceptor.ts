import { CallHandler, ExecutionContext, Injectable, NestInterceptor, UnauthorizedException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { RequestContextService } from "src/common/services/request-context.service"
import { REQUIRE_TIMEZONE_KEY } from "src/modules/hydration/hydration-log/http/decorators/require-timezone.decorator"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"

@Injectable()
export class RequireTimezoneInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest()

    const requireTimezone = this.reflector.getAllAndOverride<boolean>(REQUIRE_TIMEZONE_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!requireTimezone) {
      return next.handle()
    }

    const user = request.user

    const profile = await this.profileRepository.findOne(user.id)

    if (!profile) {
      throw new UnauthorizedException({
        message: "Crie um perfil para prosseguir.",
        code: "REQUIRE_PROFILE",
      })
    }

    this.requestContext.setTimezone(profile.timezone)

    return next.handle()
  }
}
