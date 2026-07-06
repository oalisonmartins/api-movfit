import type { AuthOutput } from "src/modules/auth/application/types/auth.types";

export class AuthResponseDto implements AuthOutput {
  readonly accessToken: string;
  readonly refreshToken: string;
}
