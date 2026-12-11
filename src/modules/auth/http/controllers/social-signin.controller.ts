import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SocialSigninUseCase } from "../../application/use-cases/social-signin.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { AuthResponseDto } from "../dtos/auth.dto"
import { SocialSigninRequestDto } from "../dtos/social-signin.dto"

@ApiTags("Auth")
@Controller("/auth")
export class SocialSigninController {
  constructor(private readonly socialSigninUseCase: SocialSigninUseCase) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
      401: ["INVALID_SOCIAL_TOKEN"],
      403: ["SOCIAL_EMAIL_NOT_VERIFIED"],
      404: ["USER_NOT_FOUND"],
      500: ["SOCIAL_PROVIDER_NOT_CONFIGURED"],
    },
    { public: true, skipOnboarding: true },
  )
  @Post("/social")
  @ApiOperation({
    summary: "Entra ou cria a conta com Apple ou Google",
    description:
      "Valida o identityToken no provedor, vincula a conta pelo e-mail verificado ou cria uma conta sem senha e devolve os tokens.",
  })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  handle(@Body() body: SocialSigninRequestDto) {
    return this.socialSigninUseCase.execute(body)
  }
}
