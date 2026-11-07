import { WeekDay } from "../../domain/enums/week-day.enum"
import { WorkoutStreakDayStatus } from "../../domain/enums/workout-streak-day-status.enum"

export interface WorkoutStreakDay {
  date: Date
  weekDay: WeekDay
  status: WorkoutStreakDayStatus
}

export interface WorkoutStreakMetrics {
  currentStreakInDays: number
  bestStreakInDays: number
  completedDaysCount: number
  missedDaysCount: number
  consistencyPercentage: number | null
}

export interface WorkoutPlanStreak extends WorkoutStreakMetrics {
  from: Date
  to: Date
  days: WorkoutStreakDay[]
}
