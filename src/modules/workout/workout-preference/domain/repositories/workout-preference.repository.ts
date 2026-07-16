import type { SetWorkoutPreferencesRequest } from 'src/modules/onboarding/application/types/set-workout-preferences.type'

import type { WorkoutPreference } from '../entities/workout-preference.entity'

export abstract class WorkoutPreferenceRepository {
  abstract findOne(userId: string): Promise<WorkoutPreference | null>
  abstract create(userId: string, input: SetWorkoutPreferencesRequest): Promise<WorkoutPreference>
}
