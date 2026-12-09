import { Controller, Get, Query } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetNutritionProgressUseCase } from "src/modules/nutrition/application/use-cases/get-nutrition-progress.use-case"
import {
  GetNutritionProgressRequestDto,
  GetNutritionProgressResponseDto,
} from "src/modules/nutrition/nutrition-log/http/dtos/get-nutrition-progress.dto"
import { NutritionProgressPresenter } from "./presenters/nutrition-progress.presenter"

@Controller()
export class NutritionLogController {
  constructor(private readonly getNutritionProgressUseCase: GetNutritionProgressUseCase) {}

  @ApiOkResponse({ type: GetNutritionProgressResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("me/nutrition-logs/progress")
  async getNutritionProgress(@Query() getNutritionProgressRequestDto: GetNutritionProgressRequestDto) {
    const { nutritionLog, macroTarget, dayType } = await this.getNutritionProgressUseCase.execute({
      date: getNutritionProgressRequestDto.date,
    })

    return { nutritionProgress: NutritionProgressPresenter.toHttp({ nutritionLog, macroTarget }), dayType }
  }
}
