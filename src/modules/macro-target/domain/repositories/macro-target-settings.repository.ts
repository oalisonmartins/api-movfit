import type { MacroTargetSettings } from "../entities/macro-target-settings.entity"
import type { UpdateMacroTargetSettingsInput } from "./types/macro-target-settings-repository.type"

export abstract class MacroTargetSettingsRepository {
  abstract findOne(userId: string): Promise<MacroTargetSettings | null>
  abstract upsert(input: UpdateMacroTargetSettingsInput): Promise<MacroTargetSettings>
  /** Ids de quem permitiu sugestões por evolução. */
  abstract findUserIdsAllowingSuggestions(): Promise<string[]>
}
