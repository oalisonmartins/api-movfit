import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator"
import { WorkoutSetTypeHttpDto } from "./workout-set-type-http.dto"

export class CreateWorkoutSetTypeRequestDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(24)
  name!: string

  @IsOptional()
  @IsBoolean()
  isWorkingSet?: boolean
}

export class CreateWorkoutSetTypeResponseDto {
  workoutSetType!: WorkoutSetTypeHttpDto
}
