import { Injectable, NotFoundException } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository";
import { GetNutritionProgressInput } from "src/modules/nutrition/application/types/get-nutrition-progress.types";

import { NutritionLogService } from "../../nutrition-log/application/services/nutrition-log.service";

@Injectable()
export class GetNutritionProgressUsecase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionLog: NutritionLogService,
    private readonly dietRepository: DietRepository
  ) {}

  async execute(input: GetNutritionProgressInput) {
    const userId = this.requestContext.getUserId();

    const activeDiet = await this.dietRepository.findOneWhere({ userId, isActive: true });

    if (!activeDiet) {
      throw new NotFoundException({
        message: "Crie uma dieta para obter seus macronutrientes diários.",
        code: "ACTIVE_DIET_NOT_FOUND",
      });
    }

    const nutritionLog = await this.nutritionLog.findOrCreate(userId, input.date);

    // TODO: Criar um presenter:

    const nutritionProgress = {
      calorie: {
        target: activeDiet.totalCalorieInKcal,
        consumed: nutritionLog.calorieInKcal,
        progress: Number(((nutritionLog.calorieInKcal / activeDiet.totalCalorieInKcal) * 100).toFixed(2)),
      },
      protein: {
        target: activeDiet.totalProteinInGrams,
        consumed: nutritionLog.proteinInGrams,
        progress: Number(((nutritionLog.proteinInGrams / activeDiet.totalProteinInGrams) * 100).toFixed(2)),
      },
      carb: {
        target: activeDiet.totalCarbInGrams,
        consumed: nutritionLog.carbInGrams,
        progress: Number(((nutritionLog.carbInGrams / activeDiet.totalCarbInGrams) * 100).toFixed(2)),
      },
      fat: {
        target: activeDiet.totalFatInGrams,
        consumed: nutritionLog.fatInGrams,
        progress: Number(((nutritionLog.fatInGrams / activeDiet.totalFatInGrams) * 100).toFixed(2)),
      },
    };

    return nutritionProgress;
  }
}
