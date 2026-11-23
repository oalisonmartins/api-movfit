import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { CheckMacroTargetSuggestionsUseCase } from "../../application/use-cases/check-macro-target-suggestions.use-case"

/** Roda todo dia; cada pessoa recebe no máximo uma sugestão por semana (ver `isDueForSuggestion`). */
@Injectable()
export class MacroTargetSuggestionCron {
  constructor(private readonly checkMacroTargetSuggestionsUseCase: CheckMacroTargetSuggestionsUseCase) {}

  @Cron(CronExpression.EVERY_DAY_AT_NOON, { name: "macro-target-suggestion", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.checkMacroTargetSuggestionsUseCase.execute()
  }
}
