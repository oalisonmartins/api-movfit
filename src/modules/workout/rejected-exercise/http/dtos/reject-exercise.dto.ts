import { IsNotEmpty, IsString, MaxLength } from "class-validator"
import { Trim } from "../../../../../http/decorators/trim.decorator"
import { RejectedExerciseHttpDto } from "./rejected-exercise-http.dto"

export class RejectedExerciseParamsDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  declare exerciseId: string
}

export class RejectExerciseRequestDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  declare name: string
}

export class RejectExerciseResponseDto {
  declare rejectedExercise: RejectedExerciseHttpDto
}
