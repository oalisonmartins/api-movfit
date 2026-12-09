import { IsString, IsUUID } from "class-validator"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { WorkoutDayHttpDto } from "./workout-day-http.dto"

export class GetWorkoutPlanDaysRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId!: string
}

export class GetWorkoutPlanDaysResponseDto {
  unitSystem!: UnitSystem
  workoutDays!: WorkoutDayHttpDto[]
}
