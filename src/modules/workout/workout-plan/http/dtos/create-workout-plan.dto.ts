import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from "class-validator"
import { WorkoutDayDto } from "src/modules/workout/http/dtos/workout-day.dto"
import { WORKOUT_PLAN_MODES, type WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import { WorkoutPlanHttpDto } from "./workout-plan-http.dto"

export class CreateWorkoutPlanRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string

  @IsOptional()
  @IsEnum(WORKOUT_PLAN_MODES)
  mode?: WorkoutPlanMode

  @IsArray()
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => WorkoutDayDto)
  workoutDays!: WorkoutDayDto[]
}

export class CreateWorkoutPlanResponseDto {
  workoutPlan!: WorkoutPlanHttpDto
}
