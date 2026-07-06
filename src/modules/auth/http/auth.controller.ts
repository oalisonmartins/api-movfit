import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from "@nestjs/common";
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler/dist";
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { RefreshTokensUsecase } from "src/modules/auth/application/usecases/refresh-tokens.usecase";
import { SigninUsecase } from "src/modules/auth/application/usecases/signin.usecase";
import { SignoutUsecase } from "src/modules/auth/application/usecases/signout.usecase";
import { SignupUsecase } from "src/modules/auth/application/usecases/signup.usecase";
import { AuthResponseDto } from "src/modules/auth/http/dtos/auth.dto";
import { RefreshTokensRequestDto } from "src/modules/auth/http/dtos/refresh-tokens.dto";
import { SigninRequestDto } from "src/modules/auth/http/dtos/signin.dto";
import { SignoutRequestDto } from "src/modules/auth/http/dtos/signout.dto";
import { SignupRequestDto } from "src/modules/auth/http/dtos/signup.dto";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly signinUsecase: SigninUsecase,
    private readonly signupUsecase: SignupUsecase,
    private readonly signoutUsecase: SignoutUsecase,
    private readonly refreshTokensUsecase: RefreshTokensUsecase
  ) {}

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("signup")
  async signup(@Body() requestDto: SignupRequestDto) {
    return this.signupUsecase.execute(requestDto);
  }

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("signin")
  async signin(@Body() requestDto: SigninRequestDto) {
    return this.signinUsecase.execute(requestDto);
  }

  @UseGuards(JwtAuthGuard)
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("signout")
  async signout(@Body() requestDto: SignoutRequestDto) {
    return this.signoutUsecase.execute(requestDto);
  }

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: AuthResponseDto })
  @Post("refresh")
  refreshTokens(@Body() requestDto: RefreshTokensRequestDto) {
    return this.refreshTokensUsecase.execute(requestDto);
  }
}
