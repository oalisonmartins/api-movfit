import { Type } from "class-transformer"
import { IsArray, IsNotEmpty, IsString, ValidateNested } from "class-validator"
import { WorkoutDayDto } from "src/modules/workout/http/dtos/workout-day.dto"
import { WorkoutPlanHttpDto } from "./workout-plan-http.dto"

export class CreateWorkoutPlanRequestDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkoutDayDto)
  workoutDays: WorkoutDayDto[]
}

export class CreateWorkoutPlanResponseDto {
  workoutPlan: WorkoutPlanHttpDto
}
