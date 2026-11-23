import type { MacroTargetSuggestion } from "src/modules/macro-target/domain/entities/macro-target-suggestion.entity"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"

export type MacroTargetSuggestionHttpOutput = ReturnType<typeof MacroTargetSuggestionPresenter.toHttp>

export class MacroTargetSuggestionPresenter {
  static toHttp(suggestion: MacroTargetSuggestion, unitSystem: UnitSystem) {
    return {
      id: suggestion.id,
      method: suggestion.method,
      currentCalories: suggestion.currentCalories,
      suggestedCalories: suggestion.suggestedCalories,
      observedWeeklyWeightChange: fromKilograms(suggestion.observedWeeklyWeightChangeInKg, unitSystem),
      expectedWeeklyWeightChange: fromKilograms(suggestion.expectedWeeklyWeightChangeInKg, unitSystem),
      averageDailyIntakeInKcal: suggestion.averageDailyIntakeInKcal,
      weighInCount: suggestion.weighInCount,
      loggedDaysCount: suggestion.loggedDaysCount,
      windowInDays: suggestion.windowInDays,
      createdAt: suggestion.createdAt,
    }
  }
}
