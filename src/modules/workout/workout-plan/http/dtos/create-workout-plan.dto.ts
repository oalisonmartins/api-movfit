import { Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from "class-validator"
import { GOALS, type Goal } from "src/modules/profile/domain/enums/goal.enum"
import {
  EMPHASIZED_MUSCLES,
  type EmphasizedMuscle,
} from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"

import { CreateWorkoutPlanInput, CreateWorkoutPlanOutput } from "../../application/types/create-workout-plan.type"
import { WEEK_DAYS, type WeekDay } from "../../domain/enums/week-day.enum"

class WorkoutDayDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string

  @IsBoolean()
  readonly isRest: boolean

  @IsInt()
  @Min(0)
  readonly estimatedDurationInSeconds: number

  @IsOptional()
  @IsString()
  readonly coverImageUrl?: string

  @IsEnum(WEEK_DAYS)
  readonly weekDay: WeekDay

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutExerciseDto)
  readonly exercises: WorkoutExerciseDto[]
}

class WorkoutExerciseDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string

  @IsInt()
  @Min(0)
  readonly order: number

  @IsOptional()
  @IsEnum(EMPHASIZED_MUSCLES)
  readonly primaryMuscle?: EmphasizedMuscle

  @IsOptional()
  @IsBoolean()
  readonly isBodyweight?: boolean

  @IsInt()
  @Min(1)
  readonly targetSets: number

  @IsInt()
  @Min(1)
  readonly minReps: number

  @IsInt()
  @Min(1)
  readonly maxReps: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  readonly targetRepsInReserve?: number

  @IsInt()
  @Min(0)
  readonly restTimeInSeconds: number

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  readonly weightIncrementInKg?: number
}

export class CreateWorkoutPlanRequestDto implements CreateWorkoutPlanInput {
  @IsString()
  @IsNotEmpty()
  readonly name: string

  @IsEnum(GOALS)
  readonly goal: Goal

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutDayDto)
  readonly workoutDays: WorkoutDayDto[]
}

export class CreateWorkoutPlanResponseDto implements CreateWorkoutPlanOutput {
  readonly workoutPlan: {
    readonly id: string
    readonly name: string
    readonly goal: Goal
    readonly createdAt: Date
    readonly updatedAt: Date
    readonly workoutDays: {
      readonly id: string
      readonly name: string
      readonly isRest: boolean
      readonly estimatedDurationInSeconds: number
      readonly coverImageUrl: string | null
      readonly weekDay: WeekDay
      readonly createdAt: Date
      readonly updatedAt: Date
      readonly exercises: {
        readonly id: string
        readonly name: string
        readonly order: number
        readonly primaryMuscle: EmphasizedMuscle | null
        readonly isBodyweight: boolean
        readonly targetSets: number
        readonly minReps: number
        readonly maxReps: number
        readonly targetRepsInReserve: number | null
        readonly restTimeInSeconds: number
        readonly weightIncrementInKg: number
        readonly createdAt: Date
        readonly updatedAt: Date
      }[]
    }[]
  }
}
