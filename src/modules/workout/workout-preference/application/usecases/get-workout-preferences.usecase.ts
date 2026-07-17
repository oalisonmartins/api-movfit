import { Injectable, NotFoundException } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"

import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import { GetWorkoutPreferencesResponse } from "../types/get-workout-preferences.type"

@Injectable()
export class GetWorkoutPreferencesUsecase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetWorkoutPreferencesResponse> {
    const userId = this.requestContext.getUserId()

    const workoutPreferences = await this.workoutPreferenceRepository.findOne(userId)

    if (!workoutPreferences) {
      throw new NotFoundException({
        message: "Preferências de treino não encontradas.",
        code: "WORKOUT_PREFERENCE_NOT_FOUND",
      })
    }

    return {
      workoutPreferences: {
        id: workoutPreferences.id,
        userId: workoutPreferences.userId,
        experienceLevel: workoutPreferences.experienceLevel,
        sessionsDuration: workoutPreferences.sessionsDuration,
        emphasizedMuscles: workoutPreferences.emphasizedMuscles,
        goal: workoutPreferences.goal,
        availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
        availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
        createdAt: workoutPreferences.createdAt,
        updatedAt: workoutPreferences.updatedAt,
      },
    }
  }
}
