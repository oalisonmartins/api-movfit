import { IsEmail, IsNotEmpty, IsString } from "class-validator"
import { SigninInput } from "src/modules/auth/application/types/signin.type"

export class SigninRequestDto implements SigninInput {
  @IsEmail({
    allow_underscores: true,
    domain_specific_validation: true,
  })
  readonly email: string

  /** No signin apenas a presença importa; a força da senha é validada no signup. */
  @IsString()
  @IsNotEmpty()
  readonly password: string
}
