import { WorkoutPlanStreak } from "../../application/types/workout-plan-streak.type"

export type WorkoutPlanStreakHttpOutput = ReturnType<typeof WorkoutPlanStreakPresenter.toHttp>

export class WorkoutPlanStreakPresenter {
  static toHttp(streak: WorkoutPlanStreak) {
    return {
      from: streak.from,
      to: streak.to,
      currentStreakInDays: streak.currentStreakInDays,
      bestStreakInDays: streak.bestStreakInDays,
      completedDaysCount: streak.completedDaysCount,
      missedDaysCount: streak.missedDaysCount,
      consistencyPercentage: streak.consistencyPercentage,
      days: streak.days.map(day => ({
        date: day.date,
        weekDay: day.weekDay,
        status: day.status,
      })),
    }
  }
}
