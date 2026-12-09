import { Body, Controller, Delete, HttpCode, HttpStatus, Put, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteDailyStepCountsUseCase } from "../application/use-cases/delete-daily-step-counts.use-case"
import { UpsertDailyStepCountsUseCase } from "../application/use-cases/upsert-daily-step-counts.use-case"
import { UpsertDailyStepCountsRequestDto } from "./dtos/upsert-daily-step-counts.dto"

@Controller()
export class StepCountController {
  constructor(
    private readonly upsertDailyStepCountsUseCase: UpsertDailyStepCountsUseCase,
    private readonly deleteDailyStepCountsUseCase: DeleteDailyStepCountsUseCase,
  ) {}

  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_STEP_COUNT_DAYS"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Put("step-counts/me")
  upsertDailyStepCounts(@Body() upsertDailyStepCountsDto: UpsertDailyStepCountsRequestDto) {
    return this.upsertDailyStepCountsUseCase.execute(upsertDailyStepCountsDto)
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses()
  @Delete("step-counts/me")
  deleteDailyStepCounts() {
    return this.deleteDailyStepCountsUseCase.execute()
  }
}
