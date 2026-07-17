import { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { ExperienceLevel } from "src/modules/workout/workout-preference/domain/enums/experience-level.enum"
import { SessionsDuration } from "src/modules/workout/workout-preference/domain/enums/sessions-duration.enum"
import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { WorkoutGoal } from "../../domain/enums/workout-goal.enum"

export interface CreateWorkoutPreferencesRequest {
  goal: WorkoutGoal
  experienceLevel: ExperienceLevel
  sessionsDuration: SessionsDuration
  availableDaysPerWeek: number
  availableTimePerDayInSeconds: number
  emphasizedMuscles?: EmphasizedMuscle[]
}

export interface CreateWorkoutPreferencesResponse {
  workoutPreferences: WorkoutPreference
}
