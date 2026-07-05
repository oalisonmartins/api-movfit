import { Controller, Get } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler/dist";

import type { AppService } from "./app.service";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @SkipThrottle()
  @Get()
  healthCheck() {
    return this.appService.check();
  }
}
