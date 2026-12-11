import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SigninUseCase } from "../../application/use-cases/signin.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { AuthResponseDto } from "../dtos/auth.dto"
import { SigninRequestDto } from "../dtos/signin.dto"

@ApiTags("Auth")
@Controller("/auth")
export class SigninController {
  constructor(private readonly signinUseCase: SigninUseCase) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR", "INVALID_EMAIL_OR_PASSWORD"],
    },
    { public: true, skipOnboarding: true },
  )
  @Post("/signin")
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  handle(@Body() body: SigninRequestDto) {
    return this.signinUseCase.execute(body)
  }
}
