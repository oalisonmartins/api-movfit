import { Injectable } from "@nestjs/common"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetSubjectService } from "../services/macro-target-subject.service"
import type { GetMacroTargetUseCaseOutput } from "../types/get-macro-target.type"

@Injectable()
export class GetMacroTargetUseCase {
  constructor(
    private readonly macroTargetService: MacroTargetService,
    private readonly macroTargetSuggestionRepository: MacroTargetSuggestionRepository,
    private readonly macroTargetSubject: MacroTargetSubjectService,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<GetMacroTargetUseCaseOutput> {
    const userId = this.requestContext.getUserId()
    const { profile, workoutPreference } = await this.macroTargetSubject.findOrFail(userId)

    const [macroTargetForUser, pendingSuggestion] = await Promise.all([
      this.macroTargetService.getOrCalculate({ userId, profile, workoutPreference }),
      this.macroTargetSuggestionRepository.findPending(userId),
    ])

    return { ...macroTargetForUser, pendingSuggestion }
  }
}
