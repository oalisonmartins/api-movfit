import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { FastifyRequest } from "fastify";
import { OnboardingService } from "src/modules/onboarding/application/services/onboarding.service";

import { SKIP_ONBOARDING_KEY } from "../decorators/skip-onboarding.decorator";

@Injectable()
export class OnboardingGuard implements CanActivate {
  constructor(
    private readonly onboardingService: OnboardingService,
    private readonly reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_ONBOARDING_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skip) {
      return true;
    }

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const user = request.user;

    const hasCompletedOnboarding = await this.onboardingService.hasCompleted(user!.id);

    if (!hasCompletedOnboarding) {
      throw new ForbiddenException({
        message: "Finalize seu cadastro inicial para continuar.",
        code: "COMPLETE_ONBOARDING",
      });
    }

    return true;
  }
}
