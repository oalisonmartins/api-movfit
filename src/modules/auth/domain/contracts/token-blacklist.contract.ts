import { Injectable } from '@nestjs/common'

@Injectable()
export abstract class TokenBlacklist {
  abstract add(jti: string, ttl: number): Promise<void>
  abstract has(jti: string): Promise<boolean>
}
