import { Body, Controller, Put, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UpsertHealthProfileUseCase } from "../../application/use-cases/upsert-health-profile.use-case"
import { UPSERT_HEALTH_PROFILE_ERRORS } from "../constants/upsert-health-profile.constant"
import { HealthProfileResponseDto } from "../dtos/health-profile.dto"
import { UpsertHealthProfileRequestDto } from "../dtos/upsert-health-profile.dto"
import { HealthProfilePresenter } from "../presenters/health-profile.presenter"

@Controller("/health-profiles")
export class UpsertHealthProfileController {
  constructor(private readonly upsertHealthProfileUseCase: UpsertHealthProfileUseCase) {}

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: HealthProfileResponseDto })
  @ApiErrorResponses(UPSERT_HEALTH_PROFILE_ERRORS)
  @Put("/me")
  async handle(@Body() body: UpsertHealthProfileRequestDto) {
    const { healthProfile, unitSystem } = await this.upsertHealthProfileUseCase.execute(body)
    return HealthProfilePresenter.toHttp({ healthProfile, unitSystem })
  }
}
