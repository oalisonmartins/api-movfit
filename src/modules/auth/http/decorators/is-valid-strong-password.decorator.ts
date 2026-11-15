import { applyDecorators } from "@nestjs/common"
import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator"

export const IsValidStrongPassword = () => {
  return applyDecorators(
    IsString(),
    IsNotEmpty(),
    IsStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minNumbers: 1,
      minSymbols: 1,
      minUppercase: 1,
    }),
  )
}
