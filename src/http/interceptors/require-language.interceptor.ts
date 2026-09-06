import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { REQUIRE_LANGUAGE_KEY } from "../../http/decorators/require-language.decorator"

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
      throw new IncompleteAccountError()
    }

    this.requestContext.setLanguage(profile.language)

    return next.handle()
  }
}
