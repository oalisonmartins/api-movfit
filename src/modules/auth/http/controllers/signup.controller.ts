import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SignupUseCase } from "../../application/use-cases/signup.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { AuthResponseDto } from "../dtos/auth.dto"
import { SignupRequestDto } from "../dtos/signup.dto"

@ApiTags("Auth")
@Controller("/auth")
export class SignupController {
  constructor(private readonly signupUseCase: SignupUseCase) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
      409: ["EMAIL_ALREADY_IN_USE"],
    },
    { public: true, skipOnboarding: true },
  )
  @Post("/signup")
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  handle(@Body() body: SignupRequestDto) {
    return this.signupUseCase.execute(body)
  }
}
