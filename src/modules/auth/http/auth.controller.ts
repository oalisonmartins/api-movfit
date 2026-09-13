import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"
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

import { IsPublic } from "./decorators/is-public.decorator"

@Controller("auth")
export class AuthController {
  constructor(
    private readonly signinUseCase: SigninUseCase,
    private readonly signupUseCase: SignupUseCase,
    private readonly signoutUseCase: SignoutUseCase,
    private readonly refreshTokensUseCase: RefreshTokensUseCase,
  ) {}

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("signup")
  async signup(@Body() requestDto: SignupRequestDto) {
    return this.signupUseCase.execute(requestDto)
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("signin")
  async signin(@Body() requestDto: SigninRequestDto) {
    return this.signinUseCase.execute(requestDto)
  }

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("signout")
  async signout(@Body() requestDto: SignoutRequestDto) {
    return this.signoutUseCase.execute(requestDto)
  }

  @IsPublic()
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @Post("refresh")
  refreshTokens(@Body() requestDto: RefreshTokensRequestDto) {
    return this.refreshTokensUseCase.execute(requestDto)
  }
}
