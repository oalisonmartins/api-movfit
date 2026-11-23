import type { WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import type { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import type { ExperienceLevel } from "../../domain/enums/experience-level.enum"
import type { SessionsDuration } from "../../domain/enums/sessions-duration.enum"

export interface UpdateWorkoutPreferenceInput {
  experienceLevel?: ExperienceLevel
  sessionsDuration?: SessionsDuration
  availableWeekDays?: WeekDay[]
  emphasizedMuscles?: EmphasizedMuscle[]
  trainingStyle?: TrainingStyle | null
  weeklyCardioMinutes?: number | null
}
