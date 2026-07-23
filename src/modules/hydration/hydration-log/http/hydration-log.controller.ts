import { Controller, Get, HttpCode, HttpStatus, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { CreateHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase"
import { GetHydrationLogHistoryUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-history.usecase"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase"
import { CreateHydrationLogResponseDto } from "src/modules/hydration/hydration-log/http/dtos/create-hydration-log.dto"
import {
  GetHydrationLogRequestDto,
  GetHydrationLogResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-log.dto"
import {
  GetHydrationLogHistoryRequestDto,
  GetHydrationLogHistoryResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-log-history.dto"
import { GetHydrationLogProgressUseCase } from "../application/usecases/get-hydration-log-progress.usecase"
import { GetLast7DaysHydrationLogsUseCase } from "../application/usecases/get-last-7-days-hydration-logs.usecase"
import {
  GetHydrationLogProgressRequestDto,
  GetHydrationLogProgressResponseDto,
} from "./dtos/get-hydration-log-progress.dto"
import { GetLast7DaysHydrationLogsResponseDto } from "./dtos/get-last-7-days-hydration-logs.dto"

@Controller()
export class HydrationLogController {
  constructor(
    private readonly createHydrationLogUseCase: CreateHydrationLogUseCase,
    private readonly getHydrationLogUseCase: GetHydrationLogUseCase,
    private readonly getHydrationLogHistoryUseCase: GetHydrationLogHistoryUseCase,
    private readonly getLast7DaysHydrationLogsUseCase: GetLast7DaysHydrationLogsUseCase,
    private readonly getHydrationLogProgressUseCase: GetHydrationLogProgressUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateHydrationLogResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("hydration-logs")
  createHydrationLog() {
    return this.createHydrationLogUseCase.execute()
  }

  @ApiOkResponse({ type: GetHydrationLogResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("me/hydration-log")
  getHydrationLog(@Query() query: GetHydrationLogRequestDto) {
    return this.getHydrationLogUseCase.execute(query.date)
  }

  @ApiOkResponse({ type: GetHydrationLogHistoryResponseDto })
  @Get("me/hydration-logs")
  @HttpCode(HttpStatus.OK)
  getHydrationLogHistory(@Query() getHydrationLogHistoryDto: GetHydrationLogHistoryRequestDto) {
    return this.getHydrationLogHistoryUseCase.execute(getHydrationLogHistoryDto.from, getHydrationLogHistoryDto.to)
  }

  @ApiOkResponse({ type: GetHydrationLogProgressResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("me/hydration-log/progress")
  getHydrationLogProgress(@Query() getHydrationLogProgressDto: GetHydrationLogProgressRequestDto) {
    return this.getHydrationLogProgressUseCase.execute({
      date: getHydrationLogProgressDto.date,
    })
  }

  @ApiOkResponse({ type: GetLast7DaysHydrationLogsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("me/hydration-logs/recent")
  getLast7DaysHydrationLogs() {
    return this.getLast7DaysHydrationLogsUseCase.execute()
  }
}
