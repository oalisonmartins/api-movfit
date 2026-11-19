import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { REQUIRE_LANGUAGE_KEY } from "../decorators/require-language.decorator"
import { REQUIRE_TIMEZONE_KEY } from "../decorators/require-timezone.decorator"
import { REQUIRE_UNIT_SYSTEM_KEY } from "../decorators/require-unit-system.decorator"

/**
 * Carrega no contexto da requisição os dados do profile pedidos pela rota (`@RequireTimezone()`,
 * `@RequireLanguage()`, `@RequireUnitSystem()`) com uma única consulta ao profile.
 */
@Injectable()
export class ProfileContextInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly profileRepository: ProfileRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const targets = [context.getHandler(), context.getClass()]

    const requiresTimezone = this.reflector.getAllAndOverride<boolean>(REQUIRE_TIMEZONE_KEY, targets) ?? false
    const requiresLanguage = this.reflector.getAllAndOverride<boolean>(REQUIRE_LANGUAGE_KEY, targets) ?? false
    const requiresUnitSystem = this.reflector.getAllAndOverride<boolean>(REQUIRE_UNIT_SYSTEM_KEY, targets) ?? false

    if (!requiresTimezone && !requiresLanguage && !requiresUnitSystem) {
      return next.handle()
    }

    const profile = await this.profileRepository.findOne(this.requestContext.getUserId())

    if (!profile) {
      throw new IncompleteAccountError()
    }

    if (requiresTimezone) {
      this.requestContext.setTimezone(profile.timezone)
    }

    if (requiresLanguage) {
      this.requestContext.setLanguage(profile.language)
    }

    if (requiresUnitSystem) {
      this.requestContext.setUnitSystem(profile.unitSystem)
    }

    return next.handle()
  }
}
