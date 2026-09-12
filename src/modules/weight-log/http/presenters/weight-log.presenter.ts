import { WeightLog } from "../../domain/entities/weight-log.entity"

interface WeightLogHttpInput {
  weightLog: WeightLog
}

export type WeightLogHttpOutput = ReturnType<typeof WeightLogPresenter.toHttp>

export class WeightLogPresenter {
  static toHttp(input: WeightLogHttpInput) {
    return {
      id: input.weightLog.id,
      date: input.weightLog.date,
      weightInKg: input.weightLog.weightInKg,
    }
  }
}
