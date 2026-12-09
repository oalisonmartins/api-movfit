import { Injectable } from "@nestjs/common"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { SignoutInput } from "src/modules/auth/application/types/signout.type"
import { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"
import { RequestContextService } from "src/shared/context/request-context.service"
import { assertTokenType } from "../validators/assert-token-type.validator"

@Injectable()
export class SignoutUseCase {
  constructor(
    private readonly tokenBlacklist: TokenBlacklist,
    private readonly tokenVerificator: TokenVerificator,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: SignoutInput) {
    const [accessPayload, refreshPayload] = await Promise.all([
      this.tokenVerificator.verify(input.accessToken),
      this.tokenVerificator.verify(input.refreshToken),
    ])

    assertTokenType(accessPayload, "access")
    assertTokenType(refreshPayload, "refresh")

    const userId = this.requestContext.getUserId()

    if (accessPayload.sub !== userId || refreshPayload.sub !== userId) {
      throw new InvalidJwtError()
    }

    const { jti: accessTokenJti, exp: accessTokenExp } = accessPayload
    const { jti: refreshTokenJti, exp: refreshTokenExp } = refreshPayload

    const accessTokenTtl = Math.max(0, accessTokenExp - Math.floor(Date.now() / 1000))
    const refreshTokenTtl = Math.max(0, refreshTokenExp - Math.floor(Date.now() / 1000))

    await Promise.all([
      this.tokenBlacklist.add(accessTokenJti, accessTokenTtl),
      this.tokenBlacklist.add(refreshTokenJti, refreshTokenTtl),
    ])
  }
}
