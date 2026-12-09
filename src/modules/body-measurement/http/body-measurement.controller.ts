import { Body, Controller, Get, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateBodyMeasurementLogUseCase } from "../application/use-cases/create-body-measurement-log.use-case"
import { GetBodyMeasurementsEvolutionUseCase } from "../application/use-cases/get-body-measurements-evolution.use-case"
import { GetLatestBodyMeasurementLogUseCase } from "../application/use-cases/get-latest-body-measurement-log.use-case"
import { GetSuggestedMeasurementMusclesUseCase } from "../application/use-cases/get-suggested-measurement-muscles.use-case"
import {
  CreateBodyMeasurementLogRequestDto,
  CreateBodyMeasurementLogResponseDto,
} from "./dtos/create-body-measurement-log.dto"
import {
  GetBodyMeasurementEvolutionResponseDto,
  GetBodyMeasurementsEvolutionRequestQueryDto,
} from "./dtos/get-body-measurements-evolution.dto"
import { GetLatestBodyMeasurementLogResponseDto } from "./dtos/get-latest-body-measurement-log.dto"
import { GetSuggestedMeasurementMusclesResponseDto } from "./dtos/get-suggested-measurement-muscles.dto"
import { BodyMeasurementEvolutionPresenter } from "./presenters/body-measurement-evolution.presenter"
import { BodyMeasurementLogPresenter } from "./presenters/body-measurement-log.presenter"
import { SuggestedMeasurementMusclesPresenter } from "./presenters/suggested-measurement-muscles.presenter"

@Controller()
export class BodyMeasurementController {
  constructor(
    private readonly createBodyMeasurementLogUseCase: CreateBodyMeasurementLogUseCase,
    private readonly getLatestBodyMeasurementLogUseCase: GetLatestBodyMeasurementLogUseCase,
    private readonly getSuggestedMeasurementMusclesUseCase: GetSuggestedMeasurementMusclesUseCase,
    private readonly getBodyMeasurementsEvolutionUseCase: GetBodyMeasurementsEvolutionUseCase,
  ) {}

  @SkipOnboarding()
  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiCreatedResponse({ type: CreateBodyMeasurementLogResponseDto })
  @ApiErrorResponses(
    {
      400: ["DUPLICATED_MEASURED_MUSCLE", "HTTP_ERROR", "LOG_DATE_IN_FUTURE", "MEASUREMENT_VALUE_OUT_OF_RANGE"],
      403: ["INCOMPLETE_ACCOUNT"],
    },
    { skipOnboarding: true },
  )
  @Post("body-measurements/logs")
  async createBodyMeasurementLog(@Body() createBodyMeasurementLogDto: CreateBodyMeasurementLogRequestDto) {
    const { bodyMeasurementLog, unitSystem } =
      await this.createBodyMeasurementLogUseCase.execute(createBodyMeasurementLogDto)

    return { bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({ bodyMeasurementLog, unitSystem }) }
  }

  @SkipOnboarding()
  @ApiOkResponse({ type: GetSuggestedMeasurementMusclesResponseDto })
  @ApiErrorResponses({}, { skipOnboarding: true })
  @Get("body-measurements/me/suggested-muscles")
  async getSuggestedMeasurementMuscles() {
    const { emphasizedMuscles } = await this.getSuggestedMeasurementMusclesUseCase.execute()

    return SuggestedMeasurementMusclesPresenter.toHttp({ emphasizedMuscles })
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetLatestBodyMeasurementLogResponseDto })
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"], 404: ["BODY_MEASUREMENT_LOG_NOT_FOUND"] })
  @Get("body-measurements/logs/me/latest")
  async getLatestBodyMeasurementLog() {
    const { bodyMeasurementLog, unitSystem } = await this.getLatestBodyMeasurementLogUseCase.execute()

    return { bodyMeasurementLog: BodyMeasurementLogPresenter.toHttp({ bodyMeasurementLog, unitSystem }) }
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetBodyMeasurementEvolutionResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_DATE_RANGE"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("body-measurements/me/evolution")
  async getBodyMeasurementsEvolution(
    @Query() getBodyMeasurementsEvolutionsDto: GetBodyMeasurementsEvolutionRequestQueryDto,
  ) {
    const { siteEvolutions, unitSystem } = await this.getBodyMeasurementsEvolutionUseCase.execute(
      getBodyMeasurementsEvolutionsDto,
    )

    return { bodyMeasurementEvolution: BodyMeasurementEvolutionPresenter.toHttp({ siteEvolutions, unitSystem }) }
  }
}
