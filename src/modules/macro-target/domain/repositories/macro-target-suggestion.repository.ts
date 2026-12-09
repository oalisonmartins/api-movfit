import type { MacroTargetSuggestion } from "../entities/macro-target-suggestion.entity"
import type {
  CreateMacroTargetSuggestionInput,
  FindMacroTargetSuggestionInput,
  RespondMacroTargetSuggestionInput,
} from "./types/macro-target-suggestion-repository.type"

export abstract class MacroTargetSuggestionRepository {
  abstract findPending(userId: string): Promise<MacroTargetSuggestion | null>
  abstract findOne(input: FindMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  abstract findLatest(userId: string): Promise<MacroTargetSuggestion | null>
  abstract create(input: CreateMacroTargetSuggestionInput): Promise<MacroTargetSuggestion>
  abstract accept(input: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  abstract reject(input: RespondMacroTargetSuggestionInput): Promise<MacroTargetSuggestion | null>
  abstract expirePendingCreatedBefore(date: Date): Promise<void>
}
