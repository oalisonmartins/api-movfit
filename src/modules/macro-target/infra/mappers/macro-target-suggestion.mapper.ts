import type { MacroTargetSuggestion as PrismaMacroTargetSuggestion } from "generated/prisma/client"
import type { MacroTargetSuggestion } from "../../domain/entities/macro-target-suggestion.entity"

export class MacroTargetSuggestionMapper {
  static toDomain(raw: PrismaMacroTargetSuggestion): MacroTargetSuggestion {
    return {
      id: raw.id,
      userId: raw.userId,
      status: raw.status,
      method: raw.method,
      currentAdjustmentInKcal: raw.currentAdjustmentInKcal,
      suggestedAdjustmentInKcal: raw.suggestedAdjustmentInKcal,
      currentCalories: raw.currentCalories,
      suggestedCalories: raw.suggestedCalories,
      observedWeeklyWeightChangeInKg: raw.observedWeeklyWeightChangeInKg,
      expectedWeeklyWeightChangeInKg: raw.expectedWeeklyWeightChangeInKg,
      averageDailyIntakeInKcal: raw.averageDailyIntakeInKcal,
      weighInCount: raw.weighInCount,
      loggedDaysCount: raw.loggedDaysCount,
      windowInDays: raw.windowInDays,
      respondedAt: raw.respondedAt,
      createdAt: raw.createdAt,
    }
  }
}
