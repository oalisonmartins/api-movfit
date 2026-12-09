import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-log.use-case"
import { GetHydrationLogsUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-logs.use-case"
import {
  GetHydrationLogParamDto,
  GetHydrationLogResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-log.dto"
import {
  GetHydrationLogsRequestDto,
  GetHydrationLogsResponseDto,
} from "src/modules/hydration/hydration-log/http/dtos/get-hydration-logs.dto"
import { GetHydrationProgressUseCase } from "../application/use-cases/get-hydration-progress.use-case"
import { GetHydrationProgressRequestDto, GetHydrationProgressResponseDto } from "./dtos/get-hydration-progress.dto"

@RequireTimezone()
@RequireUnitSystem()
@UseInterceptors(ProfileContextInterceptor)
@Controller()
export class HydrationLogController {
  constructor(
    private readonly getHydrationLogUseCase: GetHydrationLogUseCase,
    private readonly getHydrationLogsUseCase: GetHydrationLogsUseCase,
    private readonly getHydrationProgressUseCase: GetHydrationProgressUseCase,
  ) {}

  @ApiOkResponse({ type: GetHydrationProgressResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("hydration-logs/me/progress")
  getHydrationProgress(@Query() getHydrationProgressDto: GetHydrationProgressRequestDto) {
    return this.getHydrationProgressUseCase.execute(getHydrationProgressDto)
  }

  @ApiOkResponse({ type: GetHydrationLogResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("hydration-logs/me/:date")
  getHydrationLog(@Param() getHydrationLogDto: GetHydrationLogParamDto) {
    return this.getHydrationLogUseCase.execute(getHydrationLogDto)
  }

  @ApiOkResponse({ type: GetHydrationLogsResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_HYDRATION_RANGE"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("hydration-logs/me")
  getHydrationLogs(@Query() getHydrationLogsDto: GetHydrationLogsRequestDto) {
    return this.getHydrationLogsUseCase.execute(getHydrationLogsDto)
  }
}
