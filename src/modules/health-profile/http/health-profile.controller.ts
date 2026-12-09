import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Put, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DeleteHealthProfileUseCase } from "../application/use-cases/delete-health-profile.use-case"
import { GetHealthProfileUseCase } from "../application/use-cases/get-health-profile.use-case"
import { UpsertHealthProfileUseCase } from "../application/use-cases/upsert-health-profile.use-case"
import { HealthProfileResponseDto } from "./dtos/health-profile.dto"
import { UpsertHealthProfileRequestDto } from "./dtos/upsert-health-profile.dto"
import { HealthProfilePresenter } from "./presenters/health-profile.presenter"

@RequireUnitSystem()
@RequireTimezone()
@UseInterceptors(ProfileContextInterceptor)
@Controller()
export class HealthProfileController {
  constructor(
    private readonly getHealthProfileUseCase: GetHealthProfileUseCase,
    private readonly upsertHealthProfileUseCase: UpsertHealthProfileUseCase,
    private readonly deleteHealthProfileUseCase: DeleteHealthProfileUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiOkResponse({ type: HealthProfileResponseDto })
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"], 404: ["HEALTH_PROFILE_NOT_FOUND"] })
  @Get("health-profiles/me")
  async getHealthProfile() {
    const healthProfile = await this.getHealthProfileUseCase.execute()

    return {
      healthProfile: HealthProfilePresenter.toHttp({ healthProfile, unitSystem: this.requestContext.getUnitSystem() }),
    }
  }

  @ApiOkResponse({ type: HealthProfileResponseDto })
  @ApiErrorResponses({
    400: ["FLUID_RESTRICTION_OUT_OF_RANGE", "HEALTH_DATA_CONSENT_REQUIRED", "HTTP_ERROR", "INVALID_PREGNANCY_DUE_DATE"],
    403: ["INCOMPLETE_ACCOUNT"],
  })
  @Put("health-profiles/me")
  async upsertHealthProfile(@Body() upsertHealthProfileDto: UpsertHealthProfileRequestDto) {
    const healthProfile = await this.upsertHealthProfileUseCase.execute(upsertHealthProfileDto)

    return {
      healthProfile: HealthProfilePresenter.toHttp({ healthProfile, unitSystem: this.requestContext.getUnitSystem() }),
    }
  }

  /** Retira o consentimento e apaga os dados de saúde. */
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"] })
  @Delete("health-profiles/me")
  deleteHealthProfile() {
    return this.deleteHealthProfileUseCase.execute()
  }
}
