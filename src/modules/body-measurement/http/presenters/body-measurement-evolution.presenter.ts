import type { MuscleEvolution } from "../../application/types/get-body-measurement-evolution.type"

interface BodyMeasurementEvolutionHttpInput {
  muscleEvolutions: MuscleEvolution[]
}

export type BodyMeasurementEvolutionHttpOutput = ReturnType<typeof BodyMeasurementEvolutionPresenter.toHttp>

export class BodyMeasurementEvolutionPresenter {
  static toHttp(input: BodyMeasurementEvolutionHttpInput) {
    return {
      totalMuscles: input.muscleEvolutions.length,
      muscles: input.muscleEvolutions.map(muscleEvolution => ({
        muscle: muscleEvolution.muscle,
        totalMeasurements: muscleEvolution.history.length,
        summary: {
          initialValueInCm: muscleEvolution.summary.initialValue,
          currentValueInCm: muscleEvolution.summary.currentValue,
          differenceInCm: muscleEvolution.summary.difference,
          differenceInPercentage: muscleEvolution.summary.differenceInPercentage,
        },
        history: muscleEvolution.history.map(record => ({
          id: record.id,
          date: record.date,
          valueInCm: record.valueInCm,
        })),
      })),
    }
  }
}
