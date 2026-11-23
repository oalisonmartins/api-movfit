import { Injectable } from "@nestjs/common"
import { RecalculateDietPortionsService } from "src/modules/diet/application/services/recalculate-diet-portions.service"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetSuggestionNotFoundError } from "../errors/macro-target-suggestion-not-found.error"
import { MacroTargetSuggestionNotPendingError } from "../errors/macro-target-suggestion-not-pending.error"
import { MacroTargetSubjectService } from "../services/macro-target-subject.service"
import type { GetMacroTargetUseCaseOutput } from "../types/get-macro-target.type"
import type { RespondMacroTargetSuggestionUseCaseInput } from "../types/respond-macro-target-suggestion.type"

/**
 * Aceita a sugestão: grava a calibração, recalcula a meta e replaneja as porções de todas as dietas da pessoa
 * (os alimentos continuam os mesmos). Cada dieta é atualizada na sua própria transação depois da calibração.
 */
@Injectable()
export class AcceptMacroTargetSuggestionUseCase {
  constructor(
    private readonly macroTargetSuggestionRepository: MacroTargetSuggestionRepository,
    private readonly macroTargetService: MacroTargetService,
    private readonly recalculateDietPortions: RecalculateDietPortionsService,
    private readonly macroTargetSubject: MacroTargetSubjectService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ suggestionId }: RespondMacroTargetSuggestionUseCaseInput): Promise<GetMacroTargetUseCaseOutput> {
    const userId = this.requestContext.getUserId()

    const suggestion = await this.macroTargetSuggestionRepository.findOne({ userId, suggestionId })

    if (suggestion === null) {
      throw new MacroTargetSuggestionNotFoundError()
    }

    if (suggestion.status !== "PENDING") {
      throw new MacroTargetSuggestionNotPendingError()
    }

    const { profile, workoutPreference, dietPreference } = await this.macroTargetSubject.findOrFail(userId)

    const acceptedSuggestion = await this.macroTargetSuggestionRepository.accept({
      userId,
      suggestionId,
      respondedAt: new Date(),
    })

    if (acceptedSuggestion === null) {
      throw new MacroTargetSuggestionNotPendingError()
    }

    const macroTargetForUser = await this.macroTargetService.getOrCalculate({ userId, profile, workoutPreference })

    if (dietPreference) {
      await this.recalculateDietPortions.recalculateForUser({ userId, profile, dietPreference, workoutPreference })
    }

    return { ...macroTargetForUser, pendingSuggestion: null }
  }
}
