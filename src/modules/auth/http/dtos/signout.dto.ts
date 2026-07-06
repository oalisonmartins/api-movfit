import { IsJWT } from "class-validator";
import { SignoutInput } from "src/modules/auth/application/types/signout.types";

export class SignoutRequestDto implements SignoutInput {
  @IsJWT()
  readonly accessToken: string;

  @IsJWT()
  readonly refreshToken: string;
}
