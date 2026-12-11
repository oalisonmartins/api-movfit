import { Controller, Get, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetHealthProfileUseCase } from "../../application/use-cases/get-health-profile.use-case"
import { GET_HEALTH_PROFILE_ERRORS } from "../constants/get-health-profile.constant"
import { HealthProfileResponseDto } from "../dtos/health-profile.dto"
import { HealthProfilePresenter } from "../presenters/health-profile.presenter"

@Controller("/health-profiles")
export class GetHealthProfileController {
  constructor(private readonly getHealthProfileUseCase: GetHealthProfileUseCase) {}

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: HealthProfileResponseDto })
  @ApiErrorResponses(GET_HEALTH_PROFILE_ERRORS)
  @Get("/me")
  async handle() {
    const { healthProfile, unitSystem } = await this.getHealthProfileUseCase.execute()
    return HealthProfilePresenter.toHttp({ healthProfile, unitSystem })
  }
}
