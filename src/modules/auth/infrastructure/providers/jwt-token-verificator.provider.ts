import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { TokenVerificator } from "src/modules/auth/domain/contracts/token-verificator.contract";

import { Payload } from "../../types/payload.type";

@Injectable()
export class JwtTokenVerificator extends TokenVerificator {
  constructor(private readonly jwtService: JwtService) {
    super();
  }

  async verify(token: string): Promise<Payload> {
    return this.jwtService.verifyAsync<Payload>(token);
  }
}
