import { Controller, Get, HttpStatus } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { SkipThrottle } from "src/http/decorators/skip-throttle.decorator"
import { HealthCheckResponseDto } from "src/http/dtos/health-check-response.dto"
import { IsPublic } from "src/modules/auth/http/decorators/is-public.decorator"
import { AppService } from "./app.service"
import { APP_CONTROLLER_ERRORS } from "./constants/app.constant"
import { Reply } from "./http/decorators/reply.decorator"
import { HttpReply } from "./http/types/http-reply.type"

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiErrorResponses(APP_CONTROLLER_ERRORS)
  @IsPublic()
  @SkipOnboarding()
  @SkipThrottle()
  @ApiOkResponse({ type: HealthCheckResponseDto })
  @Get()
  async healthCheck(@Reply() reply: Pick<HttpReply, "status">) {
    const result = await this.appService.check()

    if (!result.health) {
      reply.status(HttpStatus.SERVICE_UNAVAILABLE)
    }

    return result
  }
}
