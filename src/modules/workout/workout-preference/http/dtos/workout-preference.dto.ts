import { ApiProperty } from "@nestjs/swagger"
import { WEEK_DAYS, type WeekDay } from "src/modules/workout/workout-plan/domain/enums/week-day.enum"
import { AvailableDaysPerWeek } from "../../application/types/available-days-per-week.type"
import { EmphasizedMuscle } from "../../domain/enums/emphasized-muscle.enum"
import { ExperienceLevel } from "../../domain/enums/experience-level.enum"
import { SessionsDuration } from "../../domain/enums/sessions-duration.enum"
import { TRAINING_STYLES, type TrainingStyle } from "../../domain/enums/training-style.enum"
import { WorkoutPreferenceHttpOutput } from "../presenters/workout-preference.presenter"

export class WorkoutPreferenceDto implements WorkoutPreferenceHttpOutput {
  id!: string
  availableTimePerDayInSeconds!: number
  availableDaysPerWeek!: AvailableDaysPerWeek

  @ApiProperty({ enum: WEEK_DAYS, isArray: true })
  availableWeekDays!: WeekDay[]

  emphasizedMuscles!: EmphasizedMuscle[]
  experienceLevel!: ExperienceLevel
  sessionsDuration!: SessionsDuration

  @ApiProperty({ enum: TRAINING_STYLES, nullable: true })
  trainingStyle!: TrainingStyle | null

  @ApiProperty({ type: Number, nullable: true })
  weeklyCardioMinutes!: number | null
}
