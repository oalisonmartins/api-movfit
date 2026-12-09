import { IsEmail, IsNotEmpty, IsString } from "class-validator"

export class SigninRequestDto {
  @IsEmail({
    allow_underscores: true,
    domain_specific_validation: true,
  })
  email!: string

  @IsString()
  @IsNotEmpty()
  password!: string
}
