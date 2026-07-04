import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { JwtPayload } from 'src/modules/auth/application/types/auth.types'
import { SignoutInput } from 'src/modules/auth/application/types/signout.types'
import { TokenBlacklist } from 'src/modules/auth/domain/contracts/token-blacklist.contract'

@Injectable()
export class SignoutUseCase {
  constructor(
    private readonly tokenBlacklist: TokenBlacklist,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: SignoutInput) {
    const [
      { jti: accessTokenJti, exp: accessTokenExp },
      { jti: refreshTokenJti, exp: refreshTokenExp },
    ] = await Promise.all([
      this.jwtService.verifyAsync<JwtPayload>(input.accessToken),
      this.jwtService.verifyAsync<JwtPayload>(input.refreshToken),
    ])

    const accessTokenTtl = Math.max(0, accessTokenExp - Math.floor(Date.now() / 1000))
    const refreshTokenTtl = Math.max(0, refreshTokenExp - Math.floor(Date.now() / 1000))

    await Promise.all([
      this.tokenBlacklist.add(accessTokenJti, accessTokenTtl),
      this.tokenBlacklist.add(refreshTokenJti, refreshTokenTtl),
    ])
  }
}
