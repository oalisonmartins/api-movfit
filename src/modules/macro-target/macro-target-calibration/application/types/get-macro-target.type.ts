import type {
  MacroTargetForUser,
  StoredMacroTarget,
} from "src/modules/macro-target/application/types/macro-target-service.type"
import type { MacroTargetSuggestion } from "src/modules/macro-target/domain/entities/macro-target-suggestion.entity"

export interface GetMacroTargetUseCaseOutput extends MacroTargetForUser {
  macroTarget: StoredMacroTarget
  pendingSuggestion: MacroTargetSuggestion | null
}
