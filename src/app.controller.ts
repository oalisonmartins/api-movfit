import { Controller, Get, HttpStatus, Res } from "@nestjs/common"
import { SkipThrottle } from "@nestjs/throttler/dist"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { IsPublic } from "src/modules/auth/http/decorators/is-public.decorator"

import { AppService } from "./app.service"

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @IsPublic()
  @SkipOnboarding()
  @SkipThrottle()
  @ApiErrorResponses({ 503: ["SERVICE_UNAVAILABLE"] }, { public: true, skipOnboarding: true, skipThrottle: true })
  @Get()
  async healthCheck(@Res({ passthrough: true }) reply: { status(code: number): unknown }) {
    const result = await this.appService.check()

    if (!result.health) reply.status(HttpStatus.SERVICE_UNAVAILABLE)

    return result
  }
}
