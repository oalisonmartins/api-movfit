import { WorkoutStreakDay, WorkoutStreakMetrics } from "../types/workout-plan-streak.type"

export const calculateWorkoutStreakMetrics = (days: WorkoutStreakDay[]): WorkoutStreakMetrics => {
  let currentStreakInDays = 0
  let bestStreakInDays = 0
  let completedDaysCount = 0
  let missedDaysCount = 0

  for (const { status } of days) {
    if (status === "COMPLETED") {
      completedDaysCount++
      currentStreakInDays++
      bestStreakInDays = Math.max(bestStreakInDays, currentStreakInDays)
    }

    if (status === "MISSED") {
      missedDaysCount++
      currentStreakInDays = 0
    }
  }

  const expectedDaysCount = completedDaysCount + missedDaysCount

  return {
    currentStreakInDays,
    bestStreakInDays,
    completedDaysCount,
    missedDaysCount,
    consistencyPercentage: expectedDaysCount === 0 ? null : Math.round((completedDaysCount / expectedDaysCount) * 100),
  }
}
