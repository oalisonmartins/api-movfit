import { Controller, Get } from "@nestjs/common"
import { SkipThrottle } from "@nestjs/throttler/dist"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { IsPublic } from "src/modules/auth/http/decorators/is-public.decorator"

import { AppService } from "./app.service"

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @IsPublic()
  @SkipOnboarding()
  @SkipThrottle()
  @Get()
  healthCheck() {
    return this.appService.check()
  }
}
