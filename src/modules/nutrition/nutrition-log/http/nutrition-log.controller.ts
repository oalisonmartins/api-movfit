import { Controller, Get, Query } from "@nestjs/common";
import { GetNutritionProgressUsecase } from "src/modules/nutrition/application/usecases/get-nutrition-progress.usecase";
import { GetNutritionProgressDto } from "src/modules/nutrition/nutrition-log/http/dtos/get-nutrition-progress.dto";

@Controller("nutritions/logs")
export class NutritionLogController {
  constructor(private readonly getNutritionProgressUsecase: GetNutritionProgressUsecase) {}

  @Get("progress")
  getNutritionProgress(@Query() getNutritionProgressDto: GetNutritionProgressDto) {
    return this.getNutritionProgressUsecase.execute(getNutritionProgressDto);
  }
}
