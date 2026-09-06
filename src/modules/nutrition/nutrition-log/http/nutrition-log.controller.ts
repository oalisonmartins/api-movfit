import { Controller, Get, Query } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { GetNutritionProgressUseCase } from "src/modules/nutrition/application/use-cases/get-nutrition-progress.use-case"
import {
  GetNutritionProgressRequestDto,
  GetNutritionProgressResponseDto,
} from "src/modules/nutrition/nutrition-log/http/dtos/get-nutrition-progress.dto"

@Controller()
export class NutritionLogController {
  constructor(private readonly getNutritionProgressUseCase: GetNutritionProgressUseCase) {}

  @ApiOkResponse({ type: GetNutritionProgressResponseDto })
  @Get("me/nutrition-logs/progress")
  getNutritionProgress(@Query() getNutritionProgressRequestDto: GetNutritionProgressRequestDto) {
    return this.getNutritionProgressUseCase.execute({
      date: getNutritionProgressRequestDto.date,
    })
  }
}
