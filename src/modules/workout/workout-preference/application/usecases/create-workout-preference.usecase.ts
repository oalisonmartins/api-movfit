import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { WorkoutPreferencePresenter } from "../../http/presenters/workout-preference.presenter"
import {
  CreateWorkoutPreferenceRequest,
  CreateWorkoutPreferenceResponse,
} from "../types/create-workout-preference.type"

@Injectable()
export class CreateWorkoutPreferenceUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: CreateWorkoutPreferenceRequest): Promise<CreateWorkoutPreferenceResponse> {
    const userId = this.requestContext.getUserId()

    const existentWorkoutPreference = await this.workoutPreferenceRepository.findOne(userId)

    if (existentWorkoutPreference) {
      throw new ConflictException({
        message: "Você já tem preferências de treino definidas.",
        code: "WORKOUT_PREFERENCE_ALREADY_DEFINED",
      })
    }

    const createdWorkoutPreference = await this.workoutPreferenceRepository.create(userId, {
      availableDaysPerWeek: data.availableDaysPerWeek,
      availableTimePerDayInSeconds: data.availableTimePerDayInSeconds,
      experienceLevel: data.experienceLevel,
      goal: data.goal,
      sessionsDuration: data.sessionsDuration,
      emphasizedMuscles: data.emphasizedMuscles,
    })

    return {
      workoutPreference: WorkoutPreferencePresenter.toHttp(createdWorkoutPreference),
    }
  }
}
