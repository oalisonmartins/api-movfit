import { IsNotEmpty, IsString } from "class-validator"
import { RefreshTokensInput } from "src/modules/auth/application/types/refresh-tokens.type"

export class RefreshTokensRequestDto implements RefreshTokensInput {
  @IsString()
  @IsNotEmpty()
  readonly refreshToken: string
}
