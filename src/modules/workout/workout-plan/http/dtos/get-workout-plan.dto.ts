import { IsString, IsUUID } from "class-validator"
import { WorkoutPlanHttpDto } from "./workout-plan-http.dto"

export class GetWorkoutPlanRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId!: string
}

export class GetWorkoutPlanResponseDto {
  workoutPlan!: WorkoutPlanHttpDto
}
