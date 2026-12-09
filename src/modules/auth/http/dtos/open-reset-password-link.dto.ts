import { IsJWT } from "class-validator"

export class OpenResetPasswordLinkQueryDto {
  @IsJWT()
  token!: string
}
