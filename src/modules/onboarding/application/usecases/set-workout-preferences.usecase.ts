import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import {
  SetWorkoutPreferencesRequest,
  SetWorkoutPreferencesResponse,
} from "src/modules/onboarding/application/types/set-workout-preferences.type"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"

@Injectable()
export class SetWorkoutPreferencesUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: SetWorkoutPreferencesRequest): Promise<SetWorkoutPreferencesResponse> {
    const userId = this.requestContext.getUserId()

    const existingWorkoutPreferences = await this.workoutPreferenceRepository.findOne(userId)

    if (existingWorkoutPreferences) {
      throw new ConflictException({
        message: "Você já tem preferências de treino definidas.",
        code: "WORKOUT_PREFERENCES_ALREADY_DEFINED",
      })
    }

    const createdWorkoutPreferences = await this.workoutPreferenceRepository.create(userId, {
      availableDaysPerWeek: data.availableDaysPerWeek,
      availableTimePerDayInSeconds: data.availableTimePerDayInSeconds,
      experienceLevel: data.experienceLevel,
      goal: data.goal,
      sessionsDuration: data.sessionsDuration,
      emphasizedMuscles: data.emphasizedMuscles,
    })

    return {
      workoutPreferences: {
        id: createdWorkoutPreferences.id,
        userId: createdWorkoutPreferences.userId,
        goal: createdWorkoutPreferences.goal,
        emphasizedMuscles: createdWorkoutPreferences.emphasizedMuscles,
        availableDaysPerWeek: createdWorkoutPreferences.availableDaysPerWeek,
        availableTimePerDayInSeconds: createdWorkoutPreferences.availableTimePerDayInSeconds,
        experienceLevel: createdWorkoutPreferences.experienceLevel,
        sessionsDuration: createdWorkoutPreferences.sessionsDuration,
        updatedAt: createdWorkoutPreferences.updatedAt,
        createdAt: createdWorkoutPreferences.createdAt,
      },
    }
  }
}
