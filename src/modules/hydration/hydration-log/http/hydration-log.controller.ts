import { Controller, Get, Query } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-log.use-case"
import { GetHydrationLogsHistoryUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-logs-history.use-case"
import {
  GetHydrationLogRequestDto,
  GetHydrationLogResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-log.dto"
import {
  GetHydrationLogsHistoryRequestDto,
  GetHydrationLogsHistoryResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-logs-history.dto"
import { GetHydrationLogProgressUseCase } from "../application/use-cases/get-hydration-log-progress.use-case"
import {
  GetHydrationLogProgressRequestDto,
  GetHydrationLogProgressResponseDto,
} from "./dtos/get-hydration-log-progress.dto"

@Controller()
export class HydrationLogController {
  constructor(
    private readonly getHydrationLogUseCase: GetHydrationLogUseCase,
    private readonly getHydrationLogsHistoryUseCase: GetHydrationLogsHistoryUseCase,
    private readonly getHydrationLogProgressUseCase: GetHydrationLogProgressUseCase,
  ) {}

  @ApiOkResponse({ type: GetHydrationLogResponseDto })
  @Get("me/hydration-log")
  getHydrationLog(@Query() getHydrationLogRequestDto: GetHydrationLogRequestDto) {
    return this.getHydrationLogUseCase.execute({
      date: getHydrationLogRequestDto.date,
    })
  }

  @ApiOkResponse({ type: GetHydrationLogProgressResponseDto })
  @Get("me/hydration-log/progress")
  getHydrationLogProgress(@Query() getHydrationLogProgressRequestDto: GetHydrationLogProgressRequestDto) {
    return this.getHydrationLogProgressUseCase.execute({
      date: getHydrationLogProgressRequestDto.date,
    })
  }

  @ApiOkResponse({ type: GetHydrationLogsHistoryResponseDto })
  @Get("me/hydration-logs/recent")
  getHydrationLogsHistory(@Query() getHydrationLogsHistoryRequestDto: GetHydrationLogsHistoryRequestDto) {
    return this.getHydrationLogsHistoryUseCase.execute({
      from: getHydrationLogsHistoryRequestDto.from,
      to: getHydrationLogsHistoryRequestDto.to,
    })
  }
}
