import { Body, Controller, Get, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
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

  @ApiErrorResponses({ 404: ["USER_NOT_FOUND"] }, { skipOnboarding: true })
  @Get("status")
  @HttpCode(HttpStatus.OK)
  getOnboardingStatus() {
    return this.getOnboardingStatusUseCase.execute()
  }

  /** Envia todas as etapas de uma vez e persiste em uma única transação. */
  @ApiErrorResponses(
    {
      400: [
        "DUPLICATED_MEASURED_MUSCLE",
        "HTTP_ERROR",
        "INCONSISTENT_AVAILABLE_DAYS_PER_WEEK",
        "INVALID_AVAILABLE_WEEK_DAYS",
        "INVALID_BIRTH_DATE",
        "INVALID_HEIGHT",
        "INVALID_TARGET_DATE",
        "INVALID_WEIGHT",
        "MEASUREMENT_VALUE_OUT_OF_RANGE",
      ],
      404: ["USER_NOT_FOUND"],
      409: ["ONBOARDING_ALREADY_COMPLETED"],
    },
    { skipOnboarding: true },
  )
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
