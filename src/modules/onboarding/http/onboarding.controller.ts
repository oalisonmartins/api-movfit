import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"

import { CompleteOnboardingUseCase } from "../application/use-cases/complete-onboarding.use-case"
import { CompleteOnboardingSetupUseCase } from "../application/use-cases/complete-onboarding-setup.use-case"
import { GetOnboardingStatusUseCase } from "../application/use-cases/get-onboarding-status.use-case"
import {
  CompleteOnboardingSetupRequestDto,
  CompleteOnboardingSetupResponseDto,
} from "./dtos/complete-onboarding-setup.dto"

@SkipOnboarding()
@Controller("onboarding")
export class OnboardingController {
  constructor(
    private readonly getOnboardingStatusUseCase: GetOnboardingStatusUseCase,
    private readonly completeOnboardingUseCase: CompleteOnboardingUseCase,
    private readonly completeOnboardingSetupUseCase: CompleteOnboardingSetupUseCase,
  ) {}

  @Get("status")
  getOnboardingStatus() {
    return this.getOnboardingStatusUseCase.execute()
  }

  /** Envia todas as etapas de uma vez e persiste em uma única transação. */
  @ApiCreatedResponse({ type: CompleteOnboardingSetupResponseDto })
  @Post()
  completeOnboardingSetup(@Body() completeOnboardingSetupDto: CompleteOnboardingSetupRequestDto) {
    return this.completeOnboardingSetupUseCase.execute(completeOnboardingSetupDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch()
  completeOnboarding() {
    return this.completeOnboardingUseCase.execute()
  }
}
