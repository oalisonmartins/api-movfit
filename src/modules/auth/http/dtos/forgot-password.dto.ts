import { IsEmail, IsNotEmpty } from "class-validator"

export class ForgotPasswordRequestDto {
  @IsEmail({
    allow_underscores: true,
    domain_specific_validation: true,
  })
  @IsNotEmpty()
  email!: string
}
