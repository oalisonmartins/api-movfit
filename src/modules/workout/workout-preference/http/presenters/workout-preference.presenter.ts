import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"

export type WorkoutPreferenceHttpResponse = ReturnType<typeof WorkoutPreferencePresenter.toHttp>

export class WorkoutPreferencePresenter {
  static toHttp(workoutPreference: WorkoutPreference) {
    return {
      id: workoutPreference.id,
      experienceLevel: workoutPreference.experienceLevel,
      sessionsDuration: workoutPreference.sessionsDuration,
      emphasizedMuscles: workoutPreference.emphasizedMuscles,
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
      availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
      goal: workoutPreference.goal,
    }
  }
}
