import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IncompleteOnboardingError } from "src/application/errors/incomplete-onboarding.error"
import { OnboardingService } from "src/modules/onboarding/application/services/onboarding.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { SKIP_ONBOARDING_KEY } from "../../http/decorators/skip-onboarding.decorator"

@Injectable()
export class OnboardingGuard implements CanActivate {
  constructor(
    private readonly onboardingService: OnboardingService,
    private readonly reflector: Reflector,
    private readonly requestContext: RequestContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const skipOnboarding = this.reflector.getAllAndOverride<boolean>(SKIP_ONBOARDING_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (skipOnboarding) {
      return true
    }

    const userId = this.requestContext.getUserId()

    const hasCompletedOnboarding = await this.onboardingService.hasCompleted(userId)

    if (!hasCompletedOnboarding) {
      throw new IncompleteOnboardingError()
    }

    return true
  }
}
