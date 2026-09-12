import { Injectable } from "@nestjs/common"
import type { EmphasizedMuscle } from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import { RequestContextService } from "src/shared/context/request-context.service"
import { calculateEvolution } from "src/shared/utils/evolution-calculator.util"
import { BodyMeasurementLog } from "../../domain/entities/body-measurement-log.entity"
import { BodyMeasurementLogRepository } from "../../domain/repositories/body-measurement-log.repository"
import { BodyMeasurementEvolutionPresenter } from "../../http/presenters/body-measurement-evolution.presenter"
import {
  GetBodyMeasurementEvolutionInput,
  GetBodyMeasurementEvolutionOutput,
  MuscleEvolution,
  MuscleMeasurementRecord,
} from "../types/get-body-measurement-evolution.type"

@Injectable()
export class GetBodyMeasurementEvolutionUseCase {
  constructor(
    private readonly bodyMeasurementLogRepository: BodyMeasurementLogRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetBodyMeasurementEvolutionInput): Promise<GetBodyMeasurementEvolutionOutput> {
    const userId = this.requestContext.getUserId()

    const bodyMeasurementLogs = await this.bodyMeasurementLogRepository.findManyByUserId({
      userId,
      muscles: input.muscles,
      range: {
        from: input.from,
        to: input.to,
      },
    })

    const historyByMuscle = this.groupHistoryByMuscle(bodyMeasurementLogs)

    const muscleEvolutions = [...historyByMuscle.entries()].map(
      ([muscle, history]): MuscleEvolution => ({
        muscle,
        history,
        summary: calculateEvolution({
          initialValue: history[0].valueInCm,
          currentValue: history[history.length - 1].valueInCm,
        }),
      }),
    )

    return {
      bodyMeasurementEvolution: BodyMeasurementEvolutionPresenter.toHttp({ muscleEvolutions }),
    }
  }

  private groupHistoryByMuscle(
    bodyMeasurementLogs: BodyMeasurementLog[],
  ): Map<EmphasizedMuscle, MuscleMeasurementRecord[]> {
    return bodyMeasurementLogs.reduce((historyByMuscle, bodyMeasurementLog) => {
      for (const entry of bodyMeasurementLog.bodyMeasurementEntries) {
        const history = historyByMuscle.get(entry.muscle) ?? []

        history.push({
          id: entry.id,
          date: bodyMeasurementLog.date,
          valueInCm: entry.valueInCm,
        })

        historyByMuscle.set(entry.muscle, history)
      }

      return historyByMuscle
    }, new Map<EmphasizedMuscle, MuscleMeasurementRecord[]>())
  }
}
