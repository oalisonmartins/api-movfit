import { Body, Controller, Get, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"

import { CompleteOnboardingUseCase } from "../application/use-cases/complete-onboarding.use-case"
import { GetOnboardingStatusUseCase } from "../application/use-cases/get-onboarding-status.use-case"
import { CompleteOnboardingRequestDto } from "./dtos/complete-onboarding-setup.dto"

@SkipOnboarding()
@Controller("onboarding")
export class OnboardingController {
  constructor(
    private readonly getOnboardingStatusUseCase: GetOnboardingStatusUseCase,
    private readonly completeOnboardingUseCase: CompleteOnboardingUseCase,
  ) {}

  @Get("status")
  @HttpCode(HttpStatus.OK)
  getOnboardingStatus() {
    return this.getOnboardingStatusUseCase.execute()
  }

  /** Envia todas as etapas de uma vez e persiste em uma única transação. */
  @Post()
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async completeOnboarding(@Body() { bodyMeasurement, ...completeOnboardingDto }: CompleteOnboardingRequestDto) {
    await this.completeOnboardingUseCase.execute({
      ...completeOnboardingDto,
      measurements: bodyMeasurement?.measurements,
    })
  }
}
