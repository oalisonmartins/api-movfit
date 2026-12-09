import { IsString, IsUUID } from "class-validator"

export class ActivateWorkoutPlanRequestParamDto {
  @IsString()
  @IsUUID()
  workoutPlanId!: string
}
