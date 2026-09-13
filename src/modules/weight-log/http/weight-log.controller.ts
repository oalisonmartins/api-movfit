import { Body, Controller, Get, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { CreateWeightLogUseCase } from "../application/use-cases/create-weight-log.use-case"
import { GetWeightEvolutionUseCase } from "../application/use-cases/get-weight-evolution.use-case"
import { CreateWeightLogRequestDto, CreateWeightLogResponseDto } from "./dtos/create-weight-log.dto"
import { GetWeightEvolutionRequestDto, GetWeightEvolutionResponseDto } from "./dtos/get-weight-evolution.dto"

@Controller()
export class WeightLogController {
  constructor(
    private readonly createWeightLogUseCase: CreateWeightLogUseCase,
    private readonly getWeightEvolutionUseCase: GetWeightEvolutionUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateWeightLogResponseDto })
  @Post("weight-log")
  async create(@Body() createWeightLogRequestDto: CreateWeightLogRequestDto) {
    return this.createWeightLogUseCase.execute({
      weightInKg: createWeightLogRequestDto.weightInKg,
      date: createWeightLogRequestDto.date,
    })
  }

  @ApiOkResponse({ type: GetWeightEvolutionResponseDto })
  @Get("me/weight-logs/evolution")
  getWeightEvolution(@Query() getWeightEvolutionRequestDto: GetWeightEvolutionRequestDto) {
    return this.getWeightEvolutionUseCase.execute({
      from: getWeightEvolutionRequestDto.from,
      to: getWeightEvolutionRequestDto.to,
    })
  }
}
