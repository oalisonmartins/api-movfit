import { summarizeEvolution } from "./summarize-evolution.util"

const day = (value: number) => new Date(Date.UTC(2026, 10, value))
const today = day(28)

const weightLogs = Array.from({ length: 10 }, (_, index) => ({
  date: day(1 + index * 3),
  weightInKg: 80 - index * 0.15,
}))

describe("summarizeEvolution", () => {
  it("returns the weekly trend and the average intake when logging is consistent", () => {
    const dailyIntakes = Array.from({ length: 28 }, (_, index) => ({ date: day(index + 1), calories: 2100 }))

    const summary = summarizeEvolution({ data: { weightLogs, dailyIntakes }, today })

    expect(summary?.observedWeeklyWeightChangeInKg).toBeCloseTo(-0.35, 2)
    expect(summary?.averageDailyIntakeInKcal).toBe(2100)
    expect(summary).toMatchObject({ weighInCount: 10, loggedDaysCount: 28, windowInDays: 28 })
  })

  it("ignores the intake with too many days without logging", () => {
    const dailyIntakes = [
      { date: day(2), calories: 2000 },
      { date: day(3), calories: 500 },
    ]

    const summary = summarizeEvolution({ data: { weightLogs, dailyIntakes }, today })

    expect(summary?.averageDailyIntakeInKcal).toBeNull()
    expect(summary).toMatchObject({ weighInCount: 10, loggedDaysCount: 1, windowInDays: 28 })
  })

  it("needs enough weigh-ins over at least two weeks", () => {
    expect(summarizeEvolution({ data: { weightLogs: weightLogs.slice(0, 5), dailyIntakes: [] }, today })).toBeNull()

    const shortSpan = Array.from({ length: 8 }, (_, index) => ({ date: day(20 + index), weightInKg: 80 }))
    expect(summarizeEvolution({ data: { weightLogs: shortSpan, dailyIntakes: [] }, today })).toBeNull()
  })
})
