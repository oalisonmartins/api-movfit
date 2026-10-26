import { Body, Controller, Get, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CreateWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/create-workout-preference.use-case"
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/get-workout-preference.use-case"
import {
  CreateWorkoutPreferenceRequestDto,
  CreateWorkoutPreferenceResponseDto,
} from "src/modules/workout/workout-preference/http/dtos/create-workout-preference.dto"
import { GetWorkoutPreferenceResponseDto } from "src/modules/workout/workout-preference/http/dtos/get-workout-preference.dto"

@Controller()
export class WorkoutPreferenceController {
  constructor(
    private readonly createWorkoutPreferenceUseCase: CreateWorkoutPreferenceUseCase,
    private readonly getWorkoutPreferenceUseCase: GetWorkoutPreferenceUseCase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @ApiCreatedResponse({ type: CreateWorkoutPreferenceResponseDto })
  @Post("workouts/preferences")
  createWorkoutPreference(@Body() createWorkoutPreferenceDto: CreateWorkoutPreferenceRequestDto) {
    return this.createWorkoutPreferenceUseCase.execute(createWorkoutPreferenceDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @ApiOkResponse({ type: GetWorkoutPreferenceResponseDto })
  @Get("workouts/preferences/me")
  getWorkoutPreference() {
    return this.getWorkoutPreferenceUseCase.execute()
  }
}
