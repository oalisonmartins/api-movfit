import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { JwtPayload } from 'src/modules/auth/application/types/auth.types'
import { TokenVerificator } from 'src/modules/auth/domain/contracts/token-verificator.contract'

@Injectable()
export class JwtTokenVerificator extends TokenVerificator {
  constructor(private readonly jwtService: JwtService) {
    super()
  }

  async verify(token: string): Promise<JwtPayload> {
    return this.jwtService.verifyAsync<JwtPayload>(token)
  }
}
