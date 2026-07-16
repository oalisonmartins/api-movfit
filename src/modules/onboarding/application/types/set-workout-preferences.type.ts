import type { WorkoutGoal } from '../../../workout/workout-preference/domain/enums/workout-goal.enum'
import type { EmphasizedMuscle } from '../../domain/enums/emphasized-muscles.enum'

export interface SetWorkoutPreferencesRequest {
  goal: WorkoutGoal
  availableDaysPerWeek: number
  availableTimePerDayInSeconds: number
  emphasizedMuscles?: EmphasizedMuscle[]
}

export interface SetWorkoutPreferencesResponse {
  workoutPreferences: {
    id: string
    workoutGoal: WorkoutGoal
    availableDaysPerWeek: number
    availableTimePerDayInSeconds: number
    emphasizedMuscles?: EmphasizedMuscle[]
  }
}
