import { Diet as PrismaDiet } from "generated/prisma/client"
import { DietUpdateInput } from "generated/prisma/models"
import { Diet } from "../../domain/entities/diet.entity"
import { DietTotalMacrosInput } from "../../domain/repositories/types/diet-total-macros.type"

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

  /** Converte uma variação de macros em incrementos atômicos dos totais da dieta. */
  static toTotalMacrosIncrement(increment: DietTotalMacrosInput): DietUpdateInput {
    return {
      totalCalories: { increment: increment.totalCalories },
      totalProteinsInGrams: { increment: increment.totalProteinsInGrams },
      totalCarbohydratesInGrams: { increment: increment.totalCarbohydratesInGrams },
      totalFatsInGrams: { increment: increment.totalFatsInGrams },
      totalFibersInGrams: { increment: increment.totalFibersInGrams },
      totalAddedSugarsInGrams: { increment: increment.totalAddedSugarsInGrams },
      totalSugarsInGrams: { increment: increment.totalSugarsInGrams },
    }
  }
}
