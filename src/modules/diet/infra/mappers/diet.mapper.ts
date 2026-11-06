import { Diet as PrismaDiet } from "generated/prisma/client"
import { Diet } from "../../domain/entities/diet.entity"

export type RawPrismaDiet = PrismaDiet

export class DietMapper {
  static toDomain(rawDiet: RawPrismaDiet): Diet {
    return {
      id: rawDiet.id,
      name: rawDiet.name,
      goal: rawDiet.goal,
      userId: rawDiet.userId,
      isActive: rawDiet.isActive,
      macroTargetId: rawDiet.macroTargetId,
      totalCalories: rawDiet.totalCalories,
      totalProteinsInGrams: rawDiet.totalProteinsInGrams,
      totalCarbohydratesInGrams: rawDiet.totalCarbohydratesInGrams,
      totalFatsInGrams: rawDiet.totalFatsInGrams,
      totalFibersInGrams: rawDiet.totalFibersInGrams,
      totalAddedSugarsInGrams: rawDiet.totalAddedSugarsInGrams,
      totalSugarsInGrams: rawDiet.totalSugarsInGrams,
      createdAt: rawDiet.createdAt,
      updatedAt: rawDiet.updatedAt,
    }
  }
}
