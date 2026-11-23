import type { MacroTargetSettings as PrismaMacroTargetSettings } from "generated/prisma/client"
import type { MacroTargetSettings } from "../../domain/entities/macro-target-settings.entity"

export class MacroTargetSettingsMapper {
  static toDomain(raw: PrismaMacroTargetSettings): MacroTargetSettings {
    return {
      userId: raw.userId,
      allowsEvolutionSuggestions: raw.allowsEvolutionSuggestions,
      usesTrainingDayTargets: raw.usesTrainingDayTargets,
      calibrationAdjustmentInKcal: raw.calibrationAdjustmentInKcal,
      calibratedAt: raw.calibratedAt,
    }
  }
}
