import { Controller, Get, HttpCode, HttpStatus, Post, Query, UseInterceptors } from "@nestjs/common";
import { ApiCreatedResponse } from "@nestjs/swagger";
import { CreateHydrationLogUsecase } from "src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase";
import { GetHydrationLogHistoryUsecase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-history.usecase";
import { GetHydrationLogUsecase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase";
import { Timezone } from "src/modules/hydration/hydration-log/http/decorators/timezone.decorator";
import { CreateHydrationLogDto } from "src/modules/hydration/hydration-log/http/dtos/create-log.dto";
import { GetHydrationLogHistoryDto } from "src/modules/hydration/hydration-log/http/dtos/get-history.dto";
import { GetHydrationLogDto } from "src/modules/hydration/hydration-log/http/dtos/get-log.dto";
import { TimezoneInterceptor } from "src/modules/hydration/hydration-log/http/interceptors/timezone.interceptor";

@Controller("hydrations/logs")
export class HydrationLogController {
  constructor(
    private readonly createHydrationLogUsecase: CreateHydrationLogUsecase,
    private readonly getHydrationLogUsecase: GetHydrationLogUsecase,
    private readonly getHydrationLogHistoryUsecase: GetHydrationLogHistoryUsecase
  ) {}

  @ApiCreatedResponse({ type: CreateHydrationLogDto })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createHydrationLog() {
    return this.createHydrationLogUsecase.execute();
  }

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Get()
  getHydrationLog(@Query() query: GetHydrationLogDto) {
    return this.getHydrationLogUsecase.execute(query.date);
  }

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Get("history")
  getHydrationLogHistory(@Query() getHydrationLogHistoryDto: GetHydrationLogHistoryDto) {
    return this.getHydrationLogHistoryUsecase.execute(getHydrationLogHistoryDto.from, getHydrationLogHistoryDto.to);
  }
}
