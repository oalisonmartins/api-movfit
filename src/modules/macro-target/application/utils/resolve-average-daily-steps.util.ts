import { MIN_DAYS_WITH_STEPS } from "../../domain/constants/macro-target-context.constant"

/** Média diária de passos, ou `null` quando há poucos dias com dado do aparelho. */
export const resolveAverageDailySteps = (dailySteps: { steps: number }[]): number | null => {
  if (dailySteps.length < MIN_DAYS_WITH_STEPS) return null

  return Math.round(dailySteps.reduce((sum, day) => sum + day.steps, 0) / dailySteps.length)
}
