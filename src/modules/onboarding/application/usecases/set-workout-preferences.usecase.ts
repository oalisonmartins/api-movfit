import { ConflictException, Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import {
  SetWorkoutPreferencesRequest,
  SetWorkoutPreferencesResponse,
} from 'src/modules/onboarding/application/types/set-workout-preferences.type'
import { WorkoutPreferenceRepository } from 'src/modules/workout/workout-preference/domain/repositories/workout-preference.repository'

@Injectable()
export class SetWorkoutPreferencesUsecase {
  constructor(
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SetWorkoutPreferencesRequest): Promise<SetWorkoutPreferencesResponse> {
    const userId = this.requestContext.getUserId()

    const existingWorkoutPreferences = await this.workoutPreferenceRepository.findOne(userId)

    if (existingWorkoutPreferences) {
      throw new ConflictException({
        message: 'Você já tem preferências de treino definidas.',
        code: 'WORKOUT_PREFERENCES_ALREADY_DEFINED',
      })
    }

    const workoutPreferences = await this.workoutPreferenceRepository.create(userId, input)

    return {
      workoutPreferences: {
        id: workoutPreferences.id,
        workoutGoal: workoutPreferences.goal,
        emphasizedMuscles: workoutPreferences.emphasizedMuscles,
        availableDaysPerWeek: workoutPreferences.availableDaysPerWeek,
        availableTimePerDayInSeconds: workoutPreferences.availableTimePerDayInSeconds,
      },
    }
  }
}
