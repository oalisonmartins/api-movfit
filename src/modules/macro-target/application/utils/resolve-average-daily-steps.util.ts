import { MIN_DAYS_WITH_STEPS } from "../../domain/constants/macro-target-context.constant"

export const resolveAverageDailySteps = (dailySteps: { steps: number }[]): number | null => {
  if (dailySteps.length < MIN_DAYS_WITH_STEPS) return null

  return Math.round(dailySteps.reduce((sum, day) => sum + day.steps, 0) / dailySteps.length)
}
