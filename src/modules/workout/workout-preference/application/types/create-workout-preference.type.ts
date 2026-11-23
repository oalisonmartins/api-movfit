import type { WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import { ExperienceLevel } from "src/modules/workout/workout-preference/domain/enums/experience-level.enum"
import { SessionsDuration } from "src/modules/workout/workout-preference/domain/enums/sessions-duration.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { WorkoutPreferenceHttpOutput } from "../../http/presenters/workout-preference.presenter"

export interface CreateWorkoutPreferenceInput {
  experienceLevel: ExperienceLevel
  sessionsDuration: SessionsDuration
  availableDaysPerWeek?: number
  availableWeekDays?: WeekDay[]
  availableTimePerDayInSeconds: number
  emphasizedMuscles?: EmphasizedMuscle[]
  trainingStyle?: TrainingStyle | null
  weeklyCardioMinutes?: number | null
}

export interface CreateWorkoutPreferenceOutput {
  workoutPreference: WorkoutPreferenceHttpOutput
}
