import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { REQUIRE_TIMEZONE_KEY } from "../decorators/require-timezone.decorator"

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
      throw new IncompleteAccountError()
    }

    this.requestContext.setTimezone(profile.timezone)

    return next.handle()
  }
}
