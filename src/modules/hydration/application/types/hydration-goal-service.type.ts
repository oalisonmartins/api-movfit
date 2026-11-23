import type { HydrationGoalBreakdown } from "./hydration-goal.type"

/** Ajuste de clima já gravado no registro do dia: não muda mais naquele dia. */
export interface FrozenClimate {
  climateAdjustmentInMl: number
  maxApparentTemperatureInCelsius: number | null
}

export interface HydrationGoalDayInput {
  date: Date
  frozenClimate: FrozenClimate | null
}

export interface CalculateHydrationGoalsInput {
  userId: string
  timezone: string
  days: HydrationGoalDayInput[]
}

export interface HydrationDayGoal extends HydrationGoalBreakdown {
  date: Date
  maxApparentTemperatureInCelsius: number | null
}
