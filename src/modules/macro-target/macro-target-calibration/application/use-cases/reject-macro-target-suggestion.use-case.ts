import { Injectable } from "@nestjs/common"
import { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetSuggestionNotFoundError } from "../errors/macro-target-suggestion-not-found.error"
import { MacroTargetSuggestionNotPendingError } from "../errors/macro-target-suggestion-not-pending.error"
import type { RespondMacroTargetSuggestionUseCaseInput } from "../types/respond-macro-target-suggestion.type"

@Injectable()
export class RejectMacroTargetSuggestionUseCase {
  constructor(
    private readonly macroTargetSuggestionRepository: MacroTargetSuggestionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ suggestionId }: RespondMacroTargetSuggestionUseCaseInput): Promise<void> {
    const userId = this.requestContext.getUserId()

    const suggestion = await this.macroTargetSuggestionRepository.findOne({ userId, suggestionId })

    if (suggestion === null) {
      throw new MacroTargetSuggestionNotFoundError()
    }

    if (suggestion.status !== "PENDING") {
      throw new MacroTargetSuggestionNotPendingError()
    }

    const rejectedSuggestion = await this.macroTargetSuggestionRepository.reject({
      userId,
      suggestionId,
      respondedAt: new Date(),
    })

    if (rejectedSuggestion === null) {
      throw new MacroTargetSuggestionNotPendingError()
    }
  }
}
