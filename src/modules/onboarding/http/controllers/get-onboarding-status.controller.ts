import { Controller, Get, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { GetOnboardingStatusUseCase } from "../../application/use-cases/get-onboarding-status.use-case"
import { GET_ONBOARDING_STATUS_ERRORS } from "../constants/get-onboarding-status.constant"
import { GetOnboardingStatusResponseDto } from "../dtos/get-onboarding-status.dto"
import { OnboardingStatusPresenter } from "../presenters/onboarding-status.presenter"

@Controller("/onboarding")
export class GetOnboardingStatusController {
  constructor(private readonly getOnboardingStatusUseCase: GetOnboardingStatusUseCase) {}

  @ApiErrorResponses(GET_ONBOARDING_STATUS_ERRORS)
  @SkipOnboarding()
  @ApiOkResponse({ type: GetOnboardingStatusResponseDto })
  @Get("/status")
  @HttpCode(HttpStatus.OK)
  async handle() {
    const status = await this.getOnboardingStatusUseCase.execute()
    return OnboardingStatusPresenter.toHttp(status)
  }
}
