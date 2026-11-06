import { IsString, IsUUID } from "class-validator"
import { WorkoutDayHttpDto } from "./workout-day-http.dto"

export class GetWorkoutPlanDaysRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId: string
}

export class GetWorkoutPlanDaysResponseDto {
  workoutDays: WorkoutDayHttpDto[]
}
