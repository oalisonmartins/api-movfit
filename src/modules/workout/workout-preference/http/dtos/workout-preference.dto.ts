import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { WorkoutGoal } from "../../domain/enums/workout-goal.enum"
import { WorkoutPreferenceHttpResponse } from "../presenters/workout-preference.presenter"

export class WorkoutPreferenceDto implements WorkoutPreferenceHttpResponse {
  id: string
  availableTimePerDayInSeconds: number
  availableDaysPerWeek: number
  emphasizedMuscles: EmphasizedMuscle[]
  experienceLevel: ExperienceLevel
  goal: WorkoutGoal
  sessionsDuration: SessionsDuration
}
