import type { MacroTargetSuggestion } from "../entities/macro-target-suggestion.entity"
import type {
  CreateMacroTargetSuggestionInput,
  FindMacroTargetSuggestionInput,
  RespondMacroTargetSuggestionInput,
} from "./types/macro-target-suggestion-repository.type"

export abstract class MacroTargetSuggestionRepository {
  abstract findPending(userId: string): Promise<MacroTargetSuggestion | null>
  abstract findOne(input: FindMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  /** Sugestão mais recente, em qualquer situação. */
  abstract findLatest(userId: string): Promise<MacroTargetSuggestion | null>
  abstract create(input: CreateMacroTargetSuggestionInput): Promise<MacroTargetSuggestion>
  /**
   * Marca como aceita e grava a calibração sugerida nas configurações, na mesma transação.
   * Devolve `null` quando a sugestão já não está pendente (respondida por outra requisição).
   */
  abstract accept(input: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  /** Devolve `null` quando a sugestão já não está pendente. */
  abstract reject(input: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  abstract expirePendingCreatedBefore(date: Date): Promise<void>
}
