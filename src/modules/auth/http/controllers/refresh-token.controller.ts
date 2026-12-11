import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RefreshTokenUseCase } from "../../application/use-cases/refresh-token.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { AuthResponseDto } from "../dtos/auth.dto"
import { RefreshTokenRequestDto } from "../dtos/refresh-token.dto"

@ApiTags("Auth")
@Controller("/auth")
export class RefreshTokenController {
  constructor(private readonly refreshTokenUseCase: RefreshTokenUseCase) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
      401: ["INVALID_JWT", "REVOKED_JWT"],
      404: ["USER_NOT_FOUND"],
    },
    { public: true, skipOnboarding: true },
  )
  @Post("/refresh")
  @ApiOkResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.OK)
  handle(@Body() body: RefreshTokenRequestDto) {
    return this.refreshTokenUseCase.execute(body)
  }
}
