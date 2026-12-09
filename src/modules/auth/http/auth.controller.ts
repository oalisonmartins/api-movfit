import { Body, Controller, Get, Header, HttpCode, HttpStatus, Patch, Post, Query, Res } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiProduces } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { RefreshTokensUseCase } from "src/modules/auth/application/use-cases/refresh-tokens.use-case"
import { SigninUseCase } from "src/modules/auth/application/use-cases/signin.use-case"
import { SignoutUseCase } from "src/modules/auth/application/use-cases/signout.use-case"
import { SignupUseCase } from "src/modules/auth/application/use-cases/signup.use-case"
import { AuthResponseDto } from "src/modules/auth/http/dtos/auth.dto"
import { RefreshTokensRequestDto } from "src/modules/auth/http/dtos/refresh-tokens.dto"
import { SigninRequestDto } from "src/modules/auth/http/dtos/signin.dto"
import { SignoutRequestDto } from "src/modules/auth/http/dtos/signout.dto"
import { SignupRequestDto } from "src/modules/auth/http/dtos/signup.dto"
import { ChangePasswordUseCase } from "../application/use-cases/change-password.use-case"
import { ForgotPasswordUseCase } from "../application/use-cases/forgot-password.use-case"
import { ResetPasswordUseCase } from "../application/use-cases/reset-password.use-case"
import { SigninWithSocialProviderUseCase } from "../application/use-cases/signin-with-social-provider.use-case"
import { IsPublic } from "./decorators/is-public.decorator"
import { ChangePasswordRequestDto } from "./dtos/change-password.dto"
import { ForgotPasswordRequestDto } from "./dtos/forgot-password.dto"
import { OpenResetPasswordLinkQueryDto } from "./dtos/open-reset-password-link.dto"
import { ResetPasswordRequestDto } from "./dtos/reset-password.dto"
import { SigninWithSocialProviderRequestDto } from "./dtos/signin-with-social-provider.dto"
import { ResetPasswordDeepLinkPresenter } from "./presenters/reset-password-deep-link.presenter"

/** Subconjunto do `FastifyReply` usado aqui (o pacote `fastify` não é dependência direta). */
interface ContentTypeReply {
  type(contentType: string): unknown
}

@Controller("auth")
export class AuthController {
  constructor(
    private readonly signinUseCase: SigninUseCase,
    private readonly signupUseCase: SignupUseCase,
    private readonly signoutUseCase: SignoutUseCase,
    private readonly refreshTokensUseCase: RefreshTokensUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly signinWithSocialProviderUseCase: SigninWithSocialProviderUseCase,
    private readonly configService: ConfigService,
  ) {}

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 409: ["EMAIL_ALREADY_IN_USE"] }, { public: true, skipOnboarding: true })
  @Post("signup")
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  signup(@Body() requestDto: SignupRequestDto) {
    return this.signupUseCase.execute(requestDto)
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_EMAIL_OR_PASSWORD"] }, { public: true, skipOnboarding: true })
  @Post("signin")
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  signin(@Body() requestDto: SigninRequestDto) {
    return this.signinUseCase.execute(requestDto)
  }

  @IsPublic()
  @SkipOnboarding()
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
  @Post("social")
  @ApiOperation({
    summary: "Entra ou cria a conta com Apple ou Google",
    description:
      "Valida o identityToken no provedor, vincula a conta pelo e-mail verificado ou cria uma conta sem senha e devolve os tokens.",
  })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  signinWithSocialProvider(@Body() requestDto: SigninWithSocialProviderRequestDto) {
    return this.signinWithSocialProviderUseCase.execute({
      provider: requestDto.provider,
      identityToken: requestDto.identityToken,
      name: requestDto.name,
    })
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    { 400: ["HTTP_ERROR"], 401: ["INVALID_JWT", "REVOKED_JWT"], 404: ["USER_NOT_FOUND"] },
    { public: true, skipOnboarding: true },
  )
  @Post("refresh")
  @ApiOkResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.OK)
  refreshTokens(@Body() requestDto: RefreshTokensRequestDto) {
    return this.refreshTokensUseCase.execute(requestDto)
  }

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 401: ["INVALID_JWT"] }, { skipOnboarding: true })
  @Post("signout")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async signout(@Body() requestDto: SignoutRequestDto) {
    await this.signoutUseCase.execute(requestDto)
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"] }, { public: true, skipOnboarding: true })
  @Post("forgot-password")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordRequestDto) {
    await this.forgotPasswordUseCase.execute(forgotPasswordDto)
  }

  /**
   * Destino do link enviado por e-mail (`PASSWORD_RESET_URL`). Devolve uma página que abre o app
   * no deep link `PASSWORD_RESET_DEEP_LINK?token=...`; a redefinição em si é feita pelo POST.
   */
  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"] }, { public: true, skipOnboarding: true })
  @Get("reset-password")
  @ApiProduces("text/html")
  @ApiOkResponse({ description: "Página que abre o app no deep link de redefinição de senha." })
  @Header("Cache-Control", "no-store")
  openResetPasswordLink(
    @Query() { token }: OpenResetPasswordLinkQueryDto,
    @Res({ passthrough: true }) reply: ContentTypeReply,
  ) {
    const deepLinkUrl = new URL(this.configService.getOrThrow<string>("PASSWORD_RESET_DEEP_LINK"))
    deepLinkUrl.searchParams.set("token", token)

    // Definido aqui (e não via @Header) para que erros de validação continuem sendo serializados em JSON.
    reply.type("text/html; charset=utf-8")

    return ResetPasswordDeepLinkPresenter.toHtml(deepLinkUrl.toString())
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    { 400: ["HTTP_ERROR"], 401: ["INVALID_JWT", "REVOKED_JWT"], 404: ["USER_NOT_FOUND"] },
    { public: true, skipOnboarding: true },
  )
  @Post("reset-password")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordRequestDto) {
    await this.resetPasswordUseCase.execute(resetPasswordDto)
  }

  /** Revoga todos os tokens emitidos antes da troca e devolve um novo par para a sessão atual. */
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    { 400: ["CURRENT_PASSWORD_REQUIRED", "HTTP_ERROR", "INCORRECT_CURRENT_PASSWORD"], 404: ["USER_NOT_FOUND"] },
    { skipOnboarding: true },
  )
  @Patch("change-password")
  @ApiOkResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.OK)
  changePassword(@Body() changePasswordDto: ChangePasswordRequestDto) {
    return this.changePasswordUseCase.execute(changePasswordDto)
  }
}
