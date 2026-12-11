import { Controller, Get, HttpStatus, Res } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { SkipThrottle } from "src/http/decorators/skip-throttle.decorator"
import { HealthCheckResponseDto } from "src/http/dtos/health-check-response.dto"
import { IsPublic } from "src/modules/auth/http/decorators/is-public.decorator"

import { AppService } from "./app.service"

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiErrorResponses({ 503: ["SERVICE_UNAVAILABLE"] })
  @IsPublic()
  @SkipOnboarding()
  @SkipThrottle()
  @ApiOkResponse({ type: HealthCheckResponseDto })
  @Get()
  async healthCheck(@Res({ passthrough: true }) reply: { status(code: number): unknown }) {
    const result = await this.appService.check()

    if (!result.health) reply.status(HttpStatus.SERVICE_UNAVAILABLE)

    return result
  }
}
