import { Controller, Get, HttpCode, HttpStatus, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { CreateHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase"
import { GetHydrationLogsHistoryUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-logs-history.usecase"
import { CreateHydrationLogResponseDto } from "src/modules/hydration/hydration-log/http/dtos/create-hydration-log.dto"
import {
  GetHydrationLogRequestDto,
  GetHydrationLogResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-log.dto"
import {
  GetHydrationLogsHistoryRequestDto,
  GetHydrationLogsHistoryResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-logs-history.dto"
import { GetHydrationLogProgressUseCase } from "../application/usecases/get-hydration-log-progress.usecase"
import {
  GetHydrationLogProgressRequestDto,
  GetHydrationLogProgressResponseDto,
} from "./dtos/get-hydration-log-progress.dto"

@Controller()
export class HydrationLogController {
  constructor(
    private readonly createHydrationLogUseCase: CreateHydrationLogUseCase,
    private readonly getHydrationLogUseCase: GetHydrationLogUseCase,
    private readonly getHydrationLogsHistoryUseCase: GetHydrationLogsHistoryUseCase,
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
  getHydrationLog(@Query() getHydrationLogRequestDto: GetHydrationLogRequestDto) {
    return this.getHydrationLogUseCase.execute({
      date: getHydrationLogRequestDto.date,
    })
  }

  @ApiOkResponse({ type: GetHydrationLogProgressResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("me/hydration-log/progress")
  getHydrationLogProgress(@Query() getHydrationLogProgressDto: GetHydrationLogProgressRequestDto) {
    return this.getHydrationLogProgressUseCase.execute({
      date: getHydrationLogProgressDto.date,
    })
  }

  @ApiOkResponse({ type: GetHydrationLogsHistoryResponseDto })
  @Get("me/hydration-logs/recent")
  @HttpCode(HttpStatus.OK)
  getHydrationLogsHistory(@Query() getHydrationLogsHistoryDto: GetHydrationLogsHistoryRequestDto) {
    return this.getHydrationLogsHistoryUseCase.execute({
      from: getHydrationLogsHistoryDto.from,
      to: getHydrationLogsHistoryDto.to,
    })
  }
}
