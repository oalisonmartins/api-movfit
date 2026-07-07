import { Controller, Get, Query, UseInterceptors } from "@nestjs/common";
import { RequireActiveDiet } from "src/common/decorators/require-active-diet.decorator";
import { ActiveDietInterceptor } from "src/common/interceptors/active-diet.interceptor";
import { GetNutritionProgressUsecase } from "src/modules/nutrition/application/usecases/get-nutrition-progress.usecase";
import { GetNutritionProgressDto } from "src/modules/nutrition/nutrition-log/http/dtos/get-nutrition-progress.dto";

@Controller("nutritions/logs")
export class NutritionLogController {
  constructor(private readonly getNutritionProgressUsecase: GetNutritionProgressUsecase) {}

  @RequireActiveDiet()
  @UseInterceptors(ActiveDietInterceptor)
  @Get("progress")
  getNutritionProgress(@Query() getNutritionProgressDto: GetNutritionProgressDto) {
    return this.getNutritionProgressUsecase.execute(getNutritionProgressDto);
  }
}
