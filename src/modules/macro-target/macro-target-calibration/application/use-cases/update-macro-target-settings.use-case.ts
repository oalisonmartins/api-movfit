import { Injectable } from "@nestjs/common"
import type { MacroTargetSettings } from "src/modules/macro-target/domain/entities/macro-target-settings.entity"
import { MacroTargetSettingsRepository } from "src/modules/macro-target/domain/repositories/macro-target-settings.repository"
import { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { UpdateMacroTargetSettingsUseCaseInput } from "../types/update-macro-target-settings.type"

/** Permissões da pessoa: sugestões pela evolução e metas diferentes em dia de treino e de descanso. */
@Injectable()
export class UpdateMacroTargetSettingsUseCase {
  constructor(
    private readonly macroTargetSettingsRepository: MacroTargetSettingsRepository,
    private readonly macroTargetSuggestionRepository: MacroTargetSuggestionRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: UpdateMacroTargetSettingsUseCaseInput): Promise<MacroTargetSettings> {
    const userId = this.requestContext.getUserId()

    const settings = await this.macroTargetSettingsRepository.upsert({
      userId,
      allowsEvolutionSuggestions: input.allowsEvolutionSuggestions,
      usesTrainingDayTargets: input.usesTrainingDayTargets,
    })

    // Sem permissão, uma sugestão que estava esperando resposta deixa de valer.
    if (input.allowsEvolutionSuggestions === false) {
      const pendingSuggestion = await this.macroTargetSuggestionRepository.findPending(userId)

      if (pendingSuggestion) {
        await this.macroTargetSuggestionRepository.reject({
          userId,
          suggestionId: pendingSuggestion.id,
          respondedAt: new Date(),
        })
      }
    }

    return settings
  }
}
