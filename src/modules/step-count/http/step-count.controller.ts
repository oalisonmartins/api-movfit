import { Body, Controller, Delete, HttpCode, HttpStatus, Put, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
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

  /** Total de passos por dia lido pelo app no Apple Health ou no Health Connect (com permissão). */
  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put("me/step-counts")
  upsertDailyStepCounts(@Body() upsertDailyStepCountsDto: UpsertDailyStepCountsRequestDto) {
    return this.upsertDailyStepCountsUseCase.execute(upsertDailyStepCountsDto)
  }

  /** Apaga todos os passos recebidos (a integração com o Apple Health/Health Connect foi desligada). */
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("me/step-counts")
  deleteDailyStepCounts() {
    return this.deleteDailyStepCountsUseCase.execute()
  }
}
