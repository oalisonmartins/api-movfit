import type { MacroTargetSettings } from "../entities/macro-target-settings.entity"

/** Configuração de quem nunca mudou nada: sem sugestões, sem metas por dia e sem calibração. */
export const DEFAULT_MACRO_TARGET_SETTINGS: Omit<MacroTargetSettings, "userId"> = {
  allowsEvolutionSuggestions: false,
  usesTrainingDayTargets: false,
  calibrationAdjustmentInKcal: 0,
  calibratedAt: null,
}
