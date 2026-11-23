import { WorkoutPreference } from "../../domain/entities/workout-preference.entity"

export type WorkoutPreferenceHttpOutput = ReturnType<typeof WorkoutPreferencePresenter.toHttp>

export class WorkoutPreferencePresenter {
  static toHttp(workoutPreference: WorkoutPreference) {
    return {
      id: workoutPreference.id,
      experienceLevel: workoutPreference.experienceLevel,
      sessionsDuration: workoutPreference.sessionsDuration,
      emphasizedMuscles: workoutPreference.emphasizedMuscles,
      trainingStyle: workoutPreference.trainingStyle,
      weeklyCardioMinutes: workoutPreference.weeklyCardioMinutes,
      availableDaysPerWeek: workoutPreference.availableDaysPerWeek,
      availableWeekDays: workoutPreference.availableWeekDays,
      availableTimePerDayInSeconds: workoutPreference.availableTimePerDayInSeconds,
    }
  }
}
