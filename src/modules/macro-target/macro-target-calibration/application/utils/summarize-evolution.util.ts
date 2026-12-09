import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import { calculateWeightTrend } from "src/modules/macro-target/application/utils/calculate-weight-trend.util"
import {
  CALIBRATION_MIN_INTAKE_COVERAGE,
  CALIBRATION_MIN_LOGGED_DAY_KCAL,
  CALIBRATION_MIN_SPAN_IN_DAYS,
  CALIBRATION_MIN_WEIGHT_LOGS,
} from "src/modules/macro-target/domain/constants/calibration.constant"
import { DAYS_PER_WEEK } from "src/modules/macro-target/domain/constants/energy-balance.constant"
import type { EvolutionData } from "src/modules/macro-target/domain/repositories/types/evolution-data.type"

export interface EvolutionSummary {
  observedWeeklyWeightChangeInKg: number
  averageDailyIntakeInKcal: number | null
  weighInCount: number
  loggedDaysCount: number
  windowInDays: number
}

interface SummarizeEvolutionInput {
  data: EvolutionData
  today: Date
}

export const summarizeEvolution = ({ data, today }: SummarizeEvolutionInput): EvolutionSummary | null => {
  const { weightLogs, dailyIntakes } = data

  if (weightLogs.length < CALIBRATION_MIN_WEIGHT_LOGS) return null

  const firstDay = weightLogs[0].date
  const lastDay = weightLogs[weightLogs.length - 1].date

  if (differenceInCalendarDays(lastDay, firstDay, { in: tz("UTC") }) < CALIBRATION_MIN_SPAN_IN_DAYS) return null

  const dailyTrend = calculateWeightTrend(weightLogs)

  if (dailyTrend === null) return null

  const daysInPeriod = differenceInCalendarDays(today, firstDay, { in: tz("UTC") }) + 1
  const loggedDays = dailyIntakes.filter(
    intake => intake.date.getTime() >= firstDay.getTime() && intake.calories >= CALIBRATION_MIN_LOGGED_DAY_KCAL,
  )
  const hasEnoughIntake = loggedDays.length / daysInPeriod >= CALIBRATION_MIN_INTAKE_COVERAGE

  return {
    observedWeeklyWeightChangeInKg: dailyTrend * DAYS_PER_WEEK,
    averageDailyIntakeInKcal: hasEnoughIntake
      ? loggedDays.reduce((sum, intake) => sum + intake.calories, 0) / loggedDays.length
      : null,
    weighInCount: weightLogs.length,
    loggedDaysCount: loggedDays.length,
    windowInDays: daysInPeriod,
  }
}
