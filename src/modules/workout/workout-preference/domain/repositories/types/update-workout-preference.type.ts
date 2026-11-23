import type { WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import type { EmphasizedMuscle } from "../../enums/emphasized-muscle.enum"
import type { ExperienceLevel } from "../../enums/experience-level.enum"
import type { SessionsDuration } from "../../enums/sessions-duration.enum"

export interface UpdateWorkoutPreferenceRepositoryInput {
  userId: string
  experienceLevel?: ExperienceLevel
  sessionsDuration?: SessionsDuration
  availableDaysPerWeek?: number
  availableWeekDays?: WeekDay[]
  availableTimePerDayInSeconds?: number
  emphasizedMuscles?: EmphasizedMuscle[]
  trainingStyle?: TrainingStyle | null
  weeklyCardioMinutes?: number | null
}
