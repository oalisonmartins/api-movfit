import { OmitType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from "class-validator"
import { WorkoutDayDto } from "src/modules/workout/http/dtos/workout-day.dto"
import { WorkoutExerciseDto } from "src/modules/workout/http/dtos/workout-exercise.dto"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import { WORKOUT_PLAN_MODES, type WorkoutPlanMode } from "../../domain/enums/workout-plan-mode.enum"
import { WorkoutPlanHttpDto } from "./workout-plan-http.dto"

class UpdateWorkoutExerciseDto extends WorkoutExerciseDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  id?: string
}

class UpdateWorkoutDayDto extends OmitType(WorkoutDayDto, ["exercises"] as const) {
  @IsString()
  @IsNotEmpty()
  id!: string

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => UpdateWorkoutExerciseDto)
  exercises!: UpdateWorkoutExerciseDto[]
}

export class UpdateWorkoutPlanRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId!: string
}

export class UpdateWorkoutPlanRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string

  @IsOptionalNotNull()
  @IsEnum(WORKOUT_PLAN_MODES)
  mode?: WorkoutPlanMode

  @IsArray()
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => UpdateWorkoutDayDto)
  workoutDays!: UpdateWorkoutDayDto[]
}

export class UpdateWorkoutPlanResponseDto {
  workoutPlan!: WorkoutPlanHttpDto
}
