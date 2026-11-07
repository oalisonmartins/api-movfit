import { WorkoutStreakDayStatus } from "../../domain/enums/workout-streak-day-status.enum"
import { WorkoutStreakDay } from "../types/workout-plan-streak.type"
import { calculateWorkoutStreakMetrics } from "./calculate-workout-streak-metrics.util"

const makeDays = (statuses: WorkoutStreakDayStatus[]): WorkoutStreakDay[] =>
  statuses.map((status, index) => ({
    date: new Date(Date.UTC(2026, 0, index + 1)),
    weekDay: "MONDAY",
    status,
  }))

describe("calculateWorkoutStreakMetrics", () => {
  it("counts consecutive completed days as the current and best streak", () => {
    const metrics = calculateWorkoutStreakMetrics(makeDays(["COMPLETED", "COMPLETED", "COMPLETED"]))

    expect(metrics).toEqual({
      currentStreakInDays: 3,
      bestStreakInDays: 3,
      completedDaysCount: 3,
      missedDaysCount: 0,
      consistencyPercentage: 100,
    })
  })

  it("resets the current streak on a missed day but keeps the best one", () => {
    const metrics = calculateWorkoutStreakMetrics(makeDays(["COMPLETED", "COMPLETED", "MISSED", "COMPLETED"]))

    expect(metrics.currentStreakInDays).toBe(1)
    expect(metrics.bestStreakInDays).toBe(2)
    expect(metrics.consistencyPercentage).toBe(75)
  })

  it("does not break the streak on rest days", () => {
    const metrics = calculateWorkoutStreakMetrics(makeDays(["COMPLETED", "REST", "COMPLETED"]))

    expect(metrics.currentStreakInDays).toBe(2)
    expect(metrics.consistencyPercentage).toBe(100)
  })

  it("does not break the streak nor count in consistency on a pending day", () => {
    const metrics = calculateWorkoutStreakMetrics(makeDays(["COMPLETED", "COMPLETED", "PENDING"]))

    expect(metrics.currentStreakInDays).toBe(2)
    expect(metrics.missedDaysCount).toBe(0)
    expect(metrics.consistencyPercentage).toBe(100)
  })

  it("returns null consistency when there are no expected training days", () => {
    const metrics = calculateWorkoutStreakMetrics(makeDays(["REST", "PENDING"]))

    expect(metrics.currentStreakInDays).toBe(0)
    expect(metrics.consistencyPercentage).toBeNull()
  })
})
