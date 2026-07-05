import { Injectable } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { SetWorkoutPreferenceInput } from 'src/modules/onboarding/types/set-workout-preference.types'
import { WorkoutPreference } from 'src/modules/workout/preference/types/workout-preference.types'
import { WorkoutPreferencesRepository } from '../../workout/preference/repositories/workout-preference.repository'

@Injectable()
export class SetWorkoutPreferencesUseCase {
  constructor(
    private readonly workoutPreferencesRepository: WorkoutPreferencesRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SetWorkoutPreferenceInput): Promise<WorkoutPreference> {
    const userId = this.requestContext.getUserId()

    const existingWorkoutPreference = await this.workoutPreferencesRepository.findOne(userId)

    if (existingWorkoutPreference) {
      return {
        id: existingWorkoutPreference.id,
        emphasizedMuscles: existingWorkoutPreference.emphasizedMuscles,
        availableDaysPerWeek: existingWorkoutPreference.availableDaysPerWeek,
        availableTimePerDayInSeconds: existingWorkoutPreference.availableTimePerDayInSeconds,
        createdAt: existingWorkoutPreference.createdAt,
      }
    }

    const workoutPreference = await this.workoutPreferencesRepository.create(userId, input)

    return {
      id: workoutPreference.id,
      emphasizedMuscles: workoutPreference.emphasizedMuscles,
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
      availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
      createdAt: workoutPreference.createdAt,
    }
  }
}
