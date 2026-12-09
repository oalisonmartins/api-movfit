export abstract class TokenBlacklist {
  abstract add(jti: string, ttl: number): Promise<void>
  /** Atômico: true só para o primeiro chamador; false se o jti já estava na lista. */
  abstract claim(jti: string, ttl: number): Promise<boolean>
  abstract has(jti: string): Promise<boolean>
}
