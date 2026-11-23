import type { MacroTargetSettings } from "src/modules/macro-target/domain/entities/macro-target-settings.entity"

export type MacroTargetSettingsHttpOutput = ReturnType<typeof MacroTargetSettingsPresenter.toHttp>

export class MacroTargetSettingsPresenter {
  static toHttp(settings: MacroTargetSettings) {
    return {
      allowsEvolutionSuggestions: settings.allowsEvolutionSuggestions,
      usesTrainingDayTargets: settings.usesTrainingDayTargets,
      isCalibrated: settings.calibratedAt !== null,
      calibratedAt: settings.calibratedAt,
    }
  }
}
