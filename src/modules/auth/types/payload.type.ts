export interface Payload {
  purpose?: string
  type?: "access" | "refresh"
  sub: string
  jti: string
  iat: number
  exp: number
}
