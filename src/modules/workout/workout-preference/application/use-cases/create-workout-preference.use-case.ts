import { Injectable } from "@nestjs/common"
import { WorkoutPreferenceAlreadyExistsError } from "src/modules/workout/application/errors/workout-preference-already-exists.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import { CreateWorkoutPreferenceInput, CreateWorkoutPreferenceOutput } from "../types/create-workout-preference.type"
import { resolveAvailableWeekDays } from "../utils/resolve-available-week-days.util"

@Injectable()
export class CreateWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: CreateWorkoutPreferenceInput): Promise<CreateWorkoutPreferenceOutput> {
    const userId = this.requestContext.getUserId()

    const existentWorkoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (existentWorkoutPreference) {
      throw new WorkoutPreferenceAlreadyExistsError()
    }

    const availableWeekDays = resolveAvailableWeekDays({
      availableWeekDays: input.availableWeekDays,
      availableDaysPerWeek: input.availableDaysPerWeek,
    })

    const createdWorkoutPreference = await this.workoutPreferenceRepository.create(userId, {
      availableDaysPerWeek: availableWeekDays.length,
      availableWeekDays,
      availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
      experienceLevel: input.experienceLevel,
      sessionsDuration: input.sessionsDuration,
      emphasizedMuscles: input.emphasizedMuscles,
      trainingStyle: input.trainingStyle,
      weeklyCardioMinutes: input.weeklyCardioMinutes,
    })

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(createdWorkoutPreference),
    }
  }
}
