import { Body, Controller, Get, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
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
  @Post("body-measurements/logs")
  createBodyMeasurementLog(@Body() createBodyMeasurementLogDto: CreateBodyMeasurementLogRequestDto) {
    return this.createBodyMeasurementLogUseCase.execute(createBodyMeasurementLogDto)
  }

  @SkipOnboarding()
  @ApiOkResponse({ type: GetSuggestedMeasurementMusclesResponseDto })
  @Get("body-measurements/me/suggested-muscles")
  getSuggestedMeasurementMuscles() {
    return this.getSuggestedMeasurementMusclesUseCase.execute()
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetLatestBodyMeasurementLogResponseDto })
  @Get("body-measurements/logs/me/latest")
  getLatestBodyMeasurementLog() {
    return this.getLatestBodyMeasurementLogUseCase.execute()
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetBodyMeasurementEvolutionResponseDto })
  @Get("body-measurements/me/evolution")
  getBodyMeasurementsEvolution(@Query() getBodyMeasurementsEvolutionsDto: GetBodyMeasurementsEvolutionRequestQueryDto) {
    return this.getBodyMeasurementsEvolutionUseCase.execute(getBodyMeasurementsEvolutionsDto)
  }
}
