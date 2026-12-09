import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional, IsString } from "class-validator"
import { IsValidStrongPassword } from "../decorators/is-valid-strong-password.decorator"

export class ChangePasswordRequestDto {
  @ApiPropertyOptional({ description: "Obrigatória quando a conta já tem senha" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  currentPassword?: string

  @IsValidStrongPassword()
  newPassword!: string
}
