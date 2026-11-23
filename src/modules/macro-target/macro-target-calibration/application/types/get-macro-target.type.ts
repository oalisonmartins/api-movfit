import type {
  MacroTargetForUser,
  StoredMacroTarget,
} from "src/modules/macro-target/application/types/macro-target-service.type"
import type { MacroTargetSuggestion } from "src/modules/macro-target/domain/entities/macro-target-suggestion.entity"

/** Meta atual com o detalhamento do cálculo, a confiança, as configurações e a sugestão pendente, se houver. */
export interface GetMacroTargetUseCaseOutput extends MacroTargetForUser {
  macroTarget: StoredMacroTarget
  pendingSuggestion: MacroTargetSuggestion | null
}
