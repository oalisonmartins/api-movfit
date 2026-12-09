import { Body, Controller, Get, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateWeightLogUseCase } from "../application/use-cases/create-weight-log.use-case"
import { GetWeightEvolutionUseCase } from "../application/use-cases/get-weight-evolution.use-case"
import { CreateWeightLogRequestDto, CreateWeightLogResponseDto } from "./dtos/create-weight-log.dto"
import { GetWeightEvolutionRequestDto, GetWeightEvolutionResponseDto } from "./dtos/get-weight-evolution.dto"
import { WeightEvolutionPresenter } from "./presenters/weight-evolution.presenter"
import { WeightLogPresenter } from "./presenters/weight-log.presenter"

@Controller()
export class WeightLogController {
  constructor(
    private readonly createWeightLogUseCase: CreateWeightLogUseCase,
    private readonly getWeightEvolutionUseCase: GetWeightEvolutionUseCase,
  ) {}

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiCreatedResponse({ type: CreateWeightLogResponseDto })
  @Post("weight-log")
  async create(@Body() createWeightLogRequestDto: CreateWeightLogRequestDto) {
    const { weightLog, unitSystem } = await this.createWeightLogUseCase.execute({
      weight: createWeightLogRequestDto.weight,
      date: createWeightLogRequestDto.date,
    })

    return { weightLog: WeightLogPresenter.toHttp({ weightLog, unitSystem }) }
  }

  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetWeightEvolutionResponseDto })
  @Get("weight-logs/me/evolution")
  async getWeightEvolution(@Query() getWeightEvolutionRequestDto: GetWeightEvolutionRequestDto) {
    const { weightLogs, summary, unitSystem } = await this.getWeightEvolutionUseCase.execute({
      from: getWeightEvolutionRequestDto.from,
      to: getWeightEvolutionRequestDto.to,
    })

    return { weightEvolution: WeightEvolutionPresenter.toHttp({ weightLogs, summary, unitSystem }) }
  }
}
