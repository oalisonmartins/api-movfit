import { Controller, Get, Header, Query, Res } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { ApiOkResponse, ApiProduces, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { PublicRoute } from "../decorators/public-route.decorator"
import { OpenResetPasswordLinkQueryDto } from "../dtos/open-reset-password-link.dto"
import { ResetPasswordDeepLinkPresenter } from "../presenters/reset-password-deep-link.presenter"

interface ContentTypeReply {
  type(contentType: string): unknown
}

@ApiTags("Auth")
@Controller("/auth")
export class OpenResetPasswordLinkController {
  constructor(private readonly configService: ConfigService) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
    },
    { public: true, skipOnboarding: true },
  )
  @Get("/reset-password")
  @ApiProduces("text/html")
  @ApiOkResponse({
    description: "Página que abre o app no deep link de redefinição de senha.",
  })
  @Header("Cache-Control", "no-store")
  handle(@Query() query: OpenResetPasswordLinkQueryDto, @Res({ passthrough: true }) response: ContentTypeReply) {
    const deepLinkUrl = new URL(this.configService.getOrThrow<string>("PASSWORD_RESET_DEEP_LINK"))
    deepLinkUrl.searchParams.set("token", query.token)

    response.type("text/html; charset=utf-8")

    return ResetPasswordDeepLinkPresenter.toHtml(deepLinkUrl.toString())
  }
}
