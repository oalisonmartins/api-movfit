import { Injectable } from "@nestjs/common"
import { InconsistentAvailableDaysPerWeekError } from "src/modules/workout/application/errors/inconsistent-available-days-per-week.error"
import { WorkoutPreferenceAlreadyExistsError } from "src/modules/workout/application/errors/workout-preference-already-exists.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import { CreateWorkoutPreferenceInput, CreateWorkoutPreferenceOutput } from "../types/create-workout-preference.type"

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

    if (input.availableDaysPerWeek < 0 || input.availableDaysPerWeek > 7) {
      throw new InconsistentAvailableDaysPerWeekError()
    }

    const createdWorkoutPreference = await this.workoutPreferenceRepository.create(userId, {
      availableDaysPerWeek: input.availableDaysPerWeek,
      availableTimePerDayInSeconds: input.availableTimePerDayInSeconds,
      experienceLevel: input.experienceLevel,
      goal: input.goal,
      sessionsDuration: input.sessionsDuration,
      emphasizedMuscles: input.emphasizedMuscles,
    })

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(createdWorkoutPreference),
    }
  }
}
