import { applyDecorators } from "@nestjs/common"
import { IsNotEmpty, IsString, IsStrongPassword, ValidateBy } from "class-validator"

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
    // bcrypt ignora tudo após 72 bytes (UTF-8), então o limite é em bytes, não em caracteres.
    ValidateBy({
      name: "maxPasswordBytes",
      validator: {
        validate: value => typeof value === "string" && Buffer.byteLength(value, "utf8") <= 72,
        defaultMessage: () => "password must not exceed 72 bytes",
      },
    }),
  )
}
