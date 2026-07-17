import { ConflictException, Injectable } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import {
  CreateWorkoutPreferencesRequest,
  CreateWorkoutPreferencesResponse,
} from "../types/create-workout-preferences.type"

@Injectable()
export class CreateWorkoutPreferencesUseCase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(data: CreateWorkoutPreferencesRequest): Promise<CreateWorkoutPreferencesResponse> {
    const userId = this.requestContext.getUserId()

    const existentWorkoutPreferences = await this.workoutPreferenceRepository.findOne(userId)

    if (existentWorkoutPreferences) {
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
