import { CallHandler, ExecutionContext, Injectable, NestInterceptor, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { RequestContextService } from "src/common/services/request-context.service";
import { Timezone } from "src/modules/hydration/hydration-log/http/decorators/timezone.decorator";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";

@Injectable()
export class TimezoneInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const requireTimezone = this.reflector.get(Timezone, context.getHandler());

    if (!requireTimezone) {
      return next.handle();
    }

    const user = request.user;

    const profile = await this.profileRepository.findOne(user.id);

    if (!profile) {
      throw new UnauthorizedException({
        message: "Crie um perfil para prosseguir.",
        code: "REQUIRE_PROFILE",
      });
    }

    this.requestContext.setTimezone(profile.timezone);

    return next.handle();
  }
}
