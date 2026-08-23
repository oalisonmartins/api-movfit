import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type { WorkoutGoal } from "src/modules/workout/workout-preference/domain/enums/workout-goal.enum"
import { AvailableDaysPerWeek } from "../../application/types/available-days-per-week.type"
import { ExperienceLevel } from "../enums/experience-level.enum"
import { SessionsDuration } from "../enums/sessions-duration.enum"

export class WorkoutPreference {
  id: string
  userId: string
  experienceLevel: ExperienceLevel
  sessionsDuration: SessionsDuration
  availableDaysPerWeek: AvailableDaysPerWeek
  availableTimePerDayInSeconds: number
  emphasizedMuscles: EmphasizedMuscle[]
  goal: WorkoutGoal
  createdAt: Date
  updatedAt: Date
}
