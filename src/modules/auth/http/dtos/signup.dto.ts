import { IsEmail, IsString, IsStrongPassword } from "class-validator";
import { SignupInput } from "src/modules/auth/application/types/signup.types";

export class SignupRequestDto implements SignupInput {
  @IsString()
  readonly name: string;

  @IsEmail({
    allow_underscores: true,
    domain_specific_validation: true,
  })
  readonly email: string;

  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  readonly password: string;
}
