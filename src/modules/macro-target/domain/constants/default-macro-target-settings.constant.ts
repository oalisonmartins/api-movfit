import type { MacroTargetSettings } from "../entities/macro-target-settings.entity"

export const DEFAULT_MACRO_TARGET_SETTINGS: Omit<MacroTargetSettings, "userId"> = {
  allowsEvolutionSuggestions: false,
  usesTrainingDayTargets: false,
  calibrationAdjustmentInKcal: 0,
  calibratedAt: null,
}
