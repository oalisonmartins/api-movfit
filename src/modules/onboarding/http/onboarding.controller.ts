import { Controller, Get, HttpCode, HttpStatus, Patch } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"

import { CompleteOnboardingUseCase } from "../application/usecases/complete-onboarding.usecase"
import { GetOnboardingStatusUseCase } from "../application/usecases/get-onboarding-status.usecase"

@SkipOnboarding()
@Controller("onboarding")
export class OnboardingController {
  constructor(
    private readonly getOnboardingStatusUseCase: GetOnboardingStatusUseCase,
    private readonly completeOnboardingUseCase: CompleteOnboardingUseCase,
  ) {}

  @Get("status")
  getOnboardingStatus() {
    return this.getOnboardingStatusUseCase.execute()
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch()
  completeOnboarding() {
    return this.completeOnboardingUseCase.execute()
  }
}
