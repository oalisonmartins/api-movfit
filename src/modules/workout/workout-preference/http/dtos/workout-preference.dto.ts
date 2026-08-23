import { AvailableDaysPerWeek } from "../../application/types/available-days-per-week.type"
import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { WorkoutGoal } from "../../domain/enums/workout-goal.enum"
import { WorkoutPreferenceHttpOutput } from "../presenters/workout-preference.presenter"

export class WorkoutPreferenceDto implements WorkoutPreferenceHttpOutput {
  id: string
  availableTimePerDayInSeconds: number
  availableDaysPerWeek: AvailableDaysPerWeek
  emphasizedMuscles: EmphasizedMuscle[]
  experienceLevel: ExperienceLevel
  goal: WorkoutGoal
  sessionsDuration: SessionsDuration
}
