import { Body, Controller, Post } from "@nestjs/common"
import { CreateWeightLogUseCase } from "../application/use-cases/create-weight-log.use-case"
import { CreateWeightLogRequestDto } from "./dtos/create-weight-log.dto"

@Controller("weight-log")
export class WeightLogController {
  constructor(private readonly createWeightLogUseCase: CreateWeightLogUseCase) {}

  @Post()
  async create(@Body() createWeightLogRequestDto: CreateWeightLogRequestDto) {
    return this.createWeightLogUseCase.execute({
      weightInKg: createWeightLogRequestDto.weightInKg,
      date: createWeightLogRequestDto.date,
    })
  }
}
