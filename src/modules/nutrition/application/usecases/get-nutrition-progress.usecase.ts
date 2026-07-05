import { Injectable } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { GetNutritionProgressInput } from "src/modules/nutrition/application/types/get-nutrition-progress.types";

import { NutritionLogService } from "../../nutrition-log/application/services/nutrition-log.service";

@Injectable()
export class GetNutritionProgressUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionLog: NutritionLogService
  ) {}

  async execute(input: GetNutritionProgressInput) {
    const userId = this.requestContext.getUserId();

    const {
      totalCalorieInKcal,
      totalCarbInGrams,
      totalFatInGrams,
      totalProteinInGrams,
    } = this.requestContext.getActiveDiet;

    const nutritionLog = await this.nutritionLog.findOrCreate(
      userId,
      input.date
    );

    const nutritionProgress = {
      calorie: {
        target: totalCalorieInKcal,
        consumed: nutritionLog.calorieInKcal,
        progress: Number(
          ((nutritionLog.calorieInKcal / totalCalorieInKcal) * 100).toFixed(2)
        ),
      },
      protein: {
        target: totalProteinInGrams,
        consumed: nutritionLog.proteinInGrams,
        progress: Number(
          ((nutritionLog.proteinInGrams / totalProteinInGrams) * 100).toFixed(2)
        ),
      },
      carb: {
        target: totalCarbInGrams,
        consumed: nutritionLog.carbInGrams,
        progress: Number(
          ((nutritionLog.carbInGrams / totalCarbInGrams) * 100).toFixed(2)
        ),
      },
      fat: {
        target: totalFatInGrams,
        consumed: nutritionLog.fatInGrams,
        progress: Number(
          ((nutritionLog.fatInGrams / totalFatInGrams) * 100).toFixed(2)
        ),
      },
    };

    return nutritionProgress;
  }
}
