import { IsEmail, IsNotEmpty, IsString } from "class-validator"
import { SignupInput } from "src/modules/auth/application/types/signup.type"
import { IsValidStrongPassword } from "../decorators/is-valid-strong-password.decorator"

export class SignupRequestDto implements SignupInput {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsEmail({
    allow_underscores: true,
    domain_specific_validation: true,
  })
  @IsNotEmpty()
  email: string

  @IsValidStrongPassword()
  password: string
}
