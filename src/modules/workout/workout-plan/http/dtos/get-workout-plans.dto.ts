import { PaginationRequestDto, PaginationResponseDto } from "src/shared/dtos/pagination-request.dto"
import { WorkoutPlanHttpDto } from "./workout-plan-http.dto"

export class GetWorkoutPlansRequestQueryDto extends PaginationRequestDto {}

export class GetWorkoutPlansResponseDto {
  workoutPlans!: WorkoutPlanHttpDto[]
  pagination!: PaginationResponseDto
}
