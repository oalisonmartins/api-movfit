import { IsNotEmpty, IsString } from "class-validator"
import { IsValidStrongPassword } from "../decorators/is-valid-strong-password.decorator"

export class ResetPasswordRequestDto {
  @IsString()
  @IsNotEmpty()
  token!: string

  @IsValidStrongPassword()
  newPassword!: string
}
