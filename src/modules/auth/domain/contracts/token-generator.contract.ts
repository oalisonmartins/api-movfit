import { PasswordResetTokenPayload } from "./types/password-reset-token-payload.type"

export abstract class TokenGenerator {
  abstract generateAccessToken(userId: string): Promise<string>
  abstract generateRefreshToken(userId: string): Promise<string>
  abstract generatePasswordResetToken(payload: PasswordResetTokenPayload): Promise<string>
}
