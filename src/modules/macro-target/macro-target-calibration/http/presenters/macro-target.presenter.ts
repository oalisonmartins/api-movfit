import { resolveDailyMacroTarget } from "src/modules/macro-target/application/utils/resolve-daily-macro-target.util"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromKilograms } from "src/shared/utils/from-kilograms.util"
import type { GetMacroTargetUseCaseOutput } from "../../application/types/get-macro-target.type"
import { MacroTargetSettingsPresenter } from "./macro-target-settings.presenter"
import { MacroTargetSuggestionPresenter } from "./macro-target-suggestion.presenter"

interface MacroTargetHttpInput {
  output: GetMacroTargetUseCaseOutput
  unitSystem: UnitSystem
}

export type MacroTargetHttpOutput = ReturnType<typeof MacroTargetPresenter.toHttp>

export class MacroTargetPresenter {
  static toHttp({ output, unitSystem }: MacroTargetHttpInput) {
    const { macroTarget, calculation, confidence, settings, pendingSuggestion } = output

    const resolveDay = (isTrainingDay: boolean) => {
      const dailyTarget = resolveDailyMacroTarget({ macroTarget, usesTrainingDayTargets: true, isTrainingDay })
      return { calories: dailyTarget.calories, carbohydratesInGrams: dailyTarget.carbohydratesInGrams }
    }

    return {
      unitSystem,
      macroTarget: {
        id: macroTarget.id,
        calories: macroTarget.calories,
        proteinsInGrams: macroTarget.proteinsInGrams,
        carbohydratesInGrams: macroTarget.carbohydratesInGrams,
        fatsInGrams: macroTarget.fatsInGrams,
        fibersInGrams: macroTarget.fibersInGrams,
        addedSugarsInGrams: macroTarget.addedSugarsInGrams,
        totalSugarsInGrams: macroTarget.totalSugarsInGrams,
        // Só com metas por dia ativadas; os outros macros são os mesmos em todos os dias.
        trainingDay: settings.usesTrainingDayTargets ? resolveDay(true) : null,
        restDay: settings.usesTrainingDayTargets ? resolveDay(false) : null,
      },
      calculation: {
        basalMetabolicRateInKcal: calculation.basalMetabolicRateInKcal,
        maintenanceInKcal: calculation.maintenanceInKcal,
        expectedWeeklyWeightChange: fromKilograms(calculation.expectedWeeklyWeightChangeInKg, unitSystem),
      },
      confidence,
      settings: MacroTargetSettingsPresenter.toHttp(settings),
      pendingSuggestion:
        pendingSuggestion === null ? null : MacroTargetSuggestionPresenter.toHttp(pendingSuggestion, unitSystem),
    }
  }
}
