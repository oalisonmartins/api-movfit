import { IsUUID } from "class-validator"
import type { RespondMacroTargetSuggestionUseCaseInput } from "../../application/types/respond-macro-target-suggestion.type"

export class RespondMacroTargetSuggestionParamDto implements RespondMacroTargetSuggestionUseCaseInput {
  @IsUUID()
  suggestionId!: string
}
