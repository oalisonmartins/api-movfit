import { Body, Controller, Get, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import { GetWorkoutPreferencesUsecase } from "src/modules/workout/workout-preference/application/usecases/get-workout-preferences.usecase"
import { GetWorkoutPreferencesResponseDto } from "src/modules/workout/workout-preference/http/dtos/get-workout-preferences.dto"
import { CreateWorkoutPreferencesUseCase } from "../application/usecases/create-workout-preferences.usecase"
import {
  CreateWorkoutPreferencesRequestDto,
  CreateWorkoutPreferencesResponseDto,
} from "./dtos/create-workout-preferences.dto"

@Controller("workouts/preferences")
export class WorkoutPreferenceController {
  constructor(
    private readonly createWorkoutPreferencesUseCase: CreateWorkoutPreferencesUseCase,
    private readonly getWorkoutPreferencesUsecase: GetWorkoutPreferencesUsecase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @ApiCreatedResponse({ type: CreateWorkoutPreferencesResponseDto })
  @Post()
  createWorkoutPreferences(@Body() createWorkoutPreferencesDto: CreateWorkoutPreferencesRequestDto) {
    return this.createWorkoutPreferencesUseCase.execute(createWorkoutPreferencesDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @ApiOkResponse({ type: GetWorkoutPreferencesResponseDto })
  @Get()
  getWorkoutPreference() {
    return this.getWorkoutPreferencesUsecase.execute()
  }
}
