import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { ExperienceLevel } from "src/modules/workout/workout-preference/domain/enums/experience-level.enum"
import { SessionsDuration } from "src/modules/workout/workout-preference/domain/enums/sessions-duration.enum"
import type { EmphasizedMuscle } from "../../../workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { WorkoutGoal } from "../../../workout/workout-preference/domain/enums/workout-goal.enum"

export interface SetWorkoutPreferencesRequest {
  goal: WorkoutGoal
  experienceLevel: ExperienceLevel
  sessionsDuration: SessionsDuration
  availableDaysPerWeek: number
  availableTimePerDayInSeconds: number
  emphasizedMuscles?: EmphasizedMuscle[]
}

export interface SetWorkoutPreferencesResponse {
  workoutPreferences: WorkoutPreference
}
