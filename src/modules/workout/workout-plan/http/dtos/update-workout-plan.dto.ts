import { OmitType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from "class-validator"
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
  id: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateWorkoutExerciseDto)
  exercises: UpdateWorkoutExerciseDto[]
}

export class UpdateWorkoutPlanRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId: string
}

export class UpdateWorkoutPlanRequestDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsOptionalNotNull()
  @IsEnum(WORKOUT_PLAN_MODES)
  mode?: WorkoutPlanMode

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateWorkoutDayDto)
  workoutDays: UpdateWorkoutDayDto[]
}

export class UpdateWorkoutPlanResponseDto {
  workoutPlan: WorkoutPlanHttpDto
}
