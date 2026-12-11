import { type CanActivate, type ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { IncompleteOnboardingError } from "src/application/errors/incomplete-onboarding.error"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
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
    const targets = [context.getHandler(), context.getClass()]

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)
    const skipOnboarding = this.reflector.getAllAndOverride<boolean>(SKIP_ONBOARDING_KEY, targets)

    if (isPublic || skipOnboarding) {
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
