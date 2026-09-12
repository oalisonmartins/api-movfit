import { Body, Controller, Get, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CreateBodyMeasurementLogUseCase } from "../application/use-cases/create-body-measurement-log.use-case"
import { GetLatestBodyMeasurementLogUseCase } from "../application/use-cases/get-latest-body-measurement-log.use-case"
import { GetSuggestedMeasurementMusclesUseCase } from "../application/use-cases/get-suggested-measurement-muscles.use-case"
import {
  CreateBodyMeasurementLogRequestDto,
  CreateBodyMeasurementLogResponseDto,
} from "./dtos/create-body-measurement-log.dto"
import { GetLatestBodyMeasurementLogResponseDto } from "./dtos/get-latest-body-measurement-log.dto"
import { GetSuggestedMeasurementMusclesResponseDto } from "./dtos/get-suggested-measurement-muscles.dto"

@Controller()
export class BodyMeasurementController {
  constructor(
    private readonly createBodyMeasurementLogUseCase: CreateBodyMeasurementLogUseCase,
    private readonly getLatestBodyMeasurementLogUseCase: GetLatestBodyMeasurementLogUseCase,
    private readonly getSuggestedMeasurementMusclesUseCase: GetSuggestedMeasurementMusclesUseCase,
  ) {}

  @SkipOnboarding()
  @ApiCreatedResponse({ type: CreateBodyMeasurementLogResponseDto })
  @Post("body-measurement-logs")
  createBodyMeasurementLog(@Body() createBodyMeasurementLogDto: CreateBodyMeasurementLogRequestDto) {
    return this.createBodyMeasurementLogUseCase.execute(createBodyMeasurementLogDto)
  }

  @SkipOnboarding()
  @ApiOkResponse({ type: GetSuggestedMeasurementMusclesResponseDto })
  @Get("me/body-measurements/suggested-muscles")
  getSuggestedMeasurementMuscles() {
    return this.getSuggestedMeasurementMusclesUseCase.execute()
  }

  @ApiOkResponse({ type: GetLatestBodyMeasurementLogResponseDto })
  @Get("me/body-measurement-logs/latest")
  getLatestBodyMeasurementLog() {
    return this.getLatestBodyMeasurementLogUseCase.execute()
  }
}
