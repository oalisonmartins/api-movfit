import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CompleteOnboardingUseCase } from "../../application/use-cases/complete-onboarding.use-case"
import { COMPLETE_ONBOARDING_ERRORS } from "../constants/complete-onboarding.constant"
import { CompleteOnboardingRequestDto } from "../dtos/complete-onboarding.dto"

@Controller("/onboarding")
export class CompleteOnboardingController {
  constructor(private readonly completeOnboardingUseCase: CompleteOnboardingUseCase) {}

  @ApiErrorResponses(COMPLETE_ONBOARDING_ERRORS)
  @SkipOnboarding()
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("/me")
  async handle(@Body() { bodyMeasurement, ...body }: CompleteOnboardingRequestDto) {
    await this.completeOnboardingUseCase.execute({ ...body, measurements: bodyMeasurement?.measurements })
  }
}
