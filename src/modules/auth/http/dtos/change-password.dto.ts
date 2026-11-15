import { IsNotEmpty, IsString } from "class-validator"
import { IsValidStrongPassword } from "../decorators/is-valid-strong-password.decorator"

export class ChangePasswordRequestDto {
  @IsString()
  @IsNotEmpty()
  currentPassword: string

  @IsValidStrongPassword()
  newPassword: string
}
