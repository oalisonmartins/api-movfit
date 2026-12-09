import { Type } from "class-transformer"
import { IsDate, IsOptional, IsString, IsUUID } from "class-validator"
import { WeekDay } from "../../domain/enums/week-day.enum"
import { WorkoutStreakDayStatus } from "../../domain/enums/workout-streak-day-status.enum"
import { WorkoutPlanStreakHttpOutput } from "../presenters/workout-plan-streak.presenter"

export class GetWorkoutPlanStreakRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId!: string
}

export class GetWorkoutPlanStreakRequestQueryDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class WorkoutStreakDayDto {
  date!: Date
  weekDay!: WeekDay
  status!: WorkoutStreakDayStatus
}

export class WorkoutPlanStreakDto implements WorkoutPlanStreakHttpOutput {
  from!: Date
  to!: Date
  currentStreakInDays!: number
  bestStreakInDays!: number
  completedDaysCount!: number
  missedDaysCount!: number
  consistencyPercentage!: number | null
  days!: WorkoutStreakDayDto[]
}

export class GetWorkoutPlanStreakResponseDto {
  streak!: WorkoutPlanStreakDto
}
