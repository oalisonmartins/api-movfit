import { IsUUID } from "class-validator"

export class DeleteWorkoutSetTypeRequestParamsDto {
  @IsUUID()
  id!: string
}
