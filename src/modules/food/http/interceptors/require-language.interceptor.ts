import { CallHandler, ExecutionContext, Injectable, NestInterceptor, UnauthorizedException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { RequestContextService } from "src/common/services/request-context.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { REQUIRE_LANGUAGE_KEY } from "../decorators/require-language.decorator"

@Injectable()
export class RequireLanguageInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest()

    const requireLanguage = this.reflector.getAllAndOverride<boolean>(REQUIRE_LANGUAGE_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!requireLanguage) {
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

    this.requestContext.setLanguage(profile.language)

    return next.handle()
  }
}
