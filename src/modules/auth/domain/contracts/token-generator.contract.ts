import { Injectable } from '@nestjs/common'

@Injectable()
export abstract class TokenGenerator {
  abstract generateAccessToken(userId: string): Promise<string>
  abstract generateRefreshToken(userId: string): Promise<string>
}
