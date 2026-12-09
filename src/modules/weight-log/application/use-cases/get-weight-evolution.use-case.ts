import { Injectable } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { calculateEvolution } from "src/shared/utils/evolution-calculator.util"
import { resolveBoundedDateRange } from "src/shared/utils/resolve-bounded-date-range.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { WeightLogRepository } from "../../domain/repositories/weight-log.repository"
import { WeightEvolutionPresenter } from "../../http/presenters/weight-evolution.presenter"
import { GetWeightEvolutionInput, GetWeightEvolutionOutput } from "../types/get-weight-evolution.type"

@Injectable()
export class GetWeightEvolutionUseCase {
  constructor(
    private readonly weightLogRepository: WeightLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetWeightEvolutionInput): Promise<GetWeightEvolutionOutput> {
    const userId = this.requestContext.getUserId()

    const weightLogs = await this.weightLogRepository.findManyByUserId({
      userId,
      range: resolveBoundedDateRange({ from: input.from, to: input.to, today: toCalendarDay(new Date()) }),
    })

    const initialWeightLog = weightLogs.at(0)
    const currentWeightLog = weightLogs.at(-1)

    const summary =
      initialWeightLog && currentWeightLog
        ? calculateEvolution({
            initialValue: initialWeightLog.weightInKg,
            currentValue: currentWeightLog.weightInKg,
          })
        : null

    return {
      weightEvolution: WeightEvolutionPresenter.toHttp({
        weightLogs,
        summary,
        unitSystem: this.requestContext.getUnitSystem(),
      }),
    }
  }
}
