import { ExperienceLevel } from "src/modules/workout/workout-preference/domain/enums/experience-level.enum"
import { SessionsDuration } from "src/modules/workout/workout-preference/domain/enums/sessions-duration.enum"
import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { WorkoutGoal } from "../../domain/enums/workout-goal.enum"
import { WorkoutPreferenceHttpOutput } from "../../http/presenters/workout-preference.presenter"

export interface CreateWorkoutPreferenceInput {
  goal: WorkoutGoal
  experienceLevel: ExperienceLevel
  sessionsDuration: SessionsDuration
  availableDaysPerWeek: number
  availableTimePerDayInSeconds: number
  emphasizedMuscles?: EmphasizedMuscle[]
}

export interface CreateWorkoutPreferenceOutput {
  workoutPreference: WorkoutPreferenceHttpOutput
}
