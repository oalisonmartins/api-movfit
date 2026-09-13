import { Injectable } from "@nestjs/common"
import { JwtService, TokenExpiredError } from "@nestjs/jwt"
import { ExpiredJsonWebTokenError } from "src/application/errors/expired-json-web-token.error"
import { InvalidJsonWebTokenError } from "src/application/errors/invalid-json-web-token.error"
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract"

import { Payload } from "../../types/payload.type"

@Injectable()
export class JwtTokenVerificator extends TokenVerificator {
  constructor(private readonly jwtService: JwtService) {
    super()
  }

  /** Traduz falhas da lib para erros de domínio (401) em vez de vazar um 500. */
  async verify(token: string): Promise<Payload> {
    try {
      return await this.jwtService.verifyAsync<Payload>(token)
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new ExpiredJsonWebTokenError()
      }

      throw new InvalidJsonWebTokenError()
    }
  }
}
