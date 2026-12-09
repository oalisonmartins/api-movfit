import type { WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { AvailableDaysPerWeek } from "../../application/types/available-days-per-week.type"
import { ExperienceLevel } from "../enums/experience-level.enum"
import { SessionsDuration } from "../enums/sessions-duration.enum"
import type { TrainingStyle } from "../enums/training-style.enum"

export class WorkoutPreference {
  id!: string
  userId!: string
  experienceLevel!: ExperienceLevel
  sessionsDuration!: SessionsDuration
  availableDaysPerWeek!: AvailableDaysPerWeek
  availableWeekDays!: WeekDay[]
  availableTimePerDayInSeconds!: number
  emphasizedMuscles!: EmphasizedMuscle[]
  trainingStyle!: TrainingStyle | null
  weeklyCardioMinutes!: number | null
  createdAt!: Date
  updatedAt!: Date
}
