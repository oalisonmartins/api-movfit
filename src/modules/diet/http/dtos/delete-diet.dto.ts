import { IsString, IsUUID } from "class-validator"
import { DeleteDietOutput } from "../../application/types/delete-diet.type"

export class DeleteDietRequestDto {
  @IsString()
  @IsUUID()
  dietId: string
}

export class DeleteDietResponseDto implements DeleteDietOutput {
  dietId: string
}
