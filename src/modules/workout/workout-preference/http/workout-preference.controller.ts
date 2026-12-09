import { Body, Controller, Get, Patch, Post } from "@nestjs/common"
import { ApiBadRequestResponse, ApiCreatedResponse, ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CreateWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/create-workout-preference.use-case"
import { GetWorkoutPreferenceUseCase } from "src/modules/workout/workout-preference/application/use-cases/get-workout-preference.use-case"
import {
  CreateWorkoutPreferenceRequestDto,
  CreateWorkoutPreferenceResponseDto,
} from "src/modules/workout/workout-preference/http/dtos/create-workout-preference.dto"
import { GetWorkoutPreferenceResponseDto } from "src/modules/workout/workout-preference/http/dtos/get-workout-preference.dto"
import { UpdateWorkoutPreferenceUseCase } from "../application/use-cases/update-workout-preference.use-case"
import {
  UpdateWorkoutPreferenceRequestDto,
  UpdateWorkoutPreferenceResponseDto,
} from "./dtos/update-workout-preference.dto"
import { WorkoutPreferencePresenter } from "./presenters/workout-preference.presenter"

@Controller()
export class WorkoutPreferenceController {
  constructor(
    private readonly createWorkoutPreferenceUseCase: CreateWorkoutPreferenceUseCase,
    private readonly getWorkoutPreferenceUseCase: GetWorkoutPreferenceUseCase,
    private readonly updateWorkoutPreferenceUseCase: UpdateWorkoutPreferenceUseCase,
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

  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @ApiOperation({
    summary: "Atualiza a preferência de treino do usuário",
    description:
      "Campos omitidos não mudam. `sessionsDuration` recalcula `availableTimePerDayInSeconds` e `availableWeekDays` recalcula `availableDaysPerWeek`.",
  })
  @ApiOkResponse({ type: UpdateWorkoutPreferenceResponseDto })
  @ApiBadRequestResponse({ description: "INVALID_AVAILABLE_WEEK_DAYS ou erro de validação do corpo" })
  @Patch("workouts/preferences/me")
  async updateWorkoutPreference(
    @Body() updateWorkoutPreferenceDto: UpdateWorkoutPreferenceRequestDto,
  ): Promise<UpdateWorkoutPreferenceResponseDto> {
    const workoutPreference = await this.updateWorkoutPreferenceUseCase.execute({
      experienceLevel: updateWorkoutPreferenceDto.experienceLevel,
      sessionsDuration: updateWorkoutPreferenceDto.sessionsDuration,
      availableWeekDays: updateWorkoutPreferenceDto.availableWeekDays,
      emphasizedMuscles: updateWorkoutPreferenceDto.emphasizedMuscles,
      trainingStyle: updateWorkoutPreferenceDto.trainingStyle,
      weeklyCardioMinutes: updateWorkoutPreferenceDto.weeklyCardioMinutes,
    })

    return { workoutPreference: WorkoutPreferencePresenter.toHttp(workoutPreference) }
  }
}
