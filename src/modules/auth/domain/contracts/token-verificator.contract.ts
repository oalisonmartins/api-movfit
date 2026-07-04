import { JwtPayload } from 'src/modules/auth/application/types/auth.types'

export abstract class TokenVerificator {
  abstract verify(token: string): Promise<JwtPayload>
}
