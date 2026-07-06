import { IsNotEmpty, IsString } from "class-validator";
import { RefreshTokensInput } from "src/modules/auth/application/types/refresh-tokens.types";

export class RefreshTokensRequestDto implements RefreshTokensInput {
  @IsString()
  @IsNotEmpty()
  readonly refreshToken: string;
}
