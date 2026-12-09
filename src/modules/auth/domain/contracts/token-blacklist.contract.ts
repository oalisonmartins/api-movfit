export abstract class TokenBlacklist {
  abstract add(jti: string, ttl: number): Promise<void>
  abstract claim(jti: string, ttl: number): Promise<boolean>
  abstract has(jti: string): Promise<boolean>
}
