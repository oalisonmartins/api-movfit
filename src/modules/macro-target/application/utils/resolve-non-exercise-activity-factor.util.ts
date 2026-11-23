import type { ActivityLevel } from "src/modules/profile/domain/enums/activity-level.enum"

/**
 * Fator da rotina fora do treino (trabalho, deslocamento, tarefas). O treino é somado à parte, então estes
 * valores são menores que os fatores clássicos de "nível de atividade", que já embutem o exercício.
 */
const FACTOR_BY_ACTIVITY_LEVEL: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHTLY_ACTIVE: 1.3,
  MODERATELY_ACTIVE: 1.4,
  VERY_ACTIVE: 1.55,
  EXTREMELY_ACTIVE: 1.7,
}

const FACTOR_BY_DAILY_STEPS: { minSteps: number; factor: number }[] = [
  { minSteps: 12500, factor: 1.6 },
  { minSteps: 10000, factor: 1.5 },
  { minSteps: 7500, factor: 1.4 },
  { minSteps: 5000, factor: 1.3 },
  { minSteps: 0, factor: 1.2 },
]

interface ResolveNonExerciseActivityFactorInput {
  activityLevel: ActivityLevel
  averageDailySteps: number | null
}

/** Com média de passos do aparelho, ela substitui a rotina declarada. */
export const resolveNonExerciseActivityFactor = ({
  activityLevel,
  averageDailySteps,
}: ResolveNonExerciseActivityFactorInput): number => {
  if (averageDailySteps === null) {
    return FACTOR_BY_ACTIVITY_LEVEL[activityLevel]
  }

  return FACTOR_BY_DAILY_STEPS.find(({ minSteps }) => averageDailySteps >= minSteps)?.factor ?? 1.2
}
