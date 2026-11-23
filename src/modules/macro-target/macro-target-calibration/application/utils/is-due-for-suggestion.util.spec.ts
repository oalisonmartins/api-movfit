import type { MacroTargetSuggestion } from "src/modules/macro-target/domain/entities/macro-target-suggestion.entity"
import { isDueForSuggestion } from "./is-due-for-suggestion.util"

const now = new Date("2026-11-22T12:00:00.000Z")
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

const suggestion = (overrides: Partial<MacroTargetSuggestion>): MacroTargetSuggestion => ({
  id: "suggestion-1",
  userId: "user-1",
  status: "EXPIRED",
  method: "WEIGHT_TREND",
  currentAdjustmentInKcal: 0,
  suggestedAdjustmentInKcal: -150,
  currentCalories: 2000,
  suggestedCalories: 1850,
  observedWeeklyWeightChangeInKg: 0,
  expectedWeeklyWeightChangeInKg: -0.5,
  averageDailyIntakeInKcal: null,
  weighInCount: 10,
  loggedDaysCount: 0,
  windowInDays: 28,
  respondedAt: null,
  createdAt: daysAgo(30),
  ...overrides,
})

describe("isDueForSuggestion", () => {
  it("is due without previous suggestions", () => {
    expect(isDueForSuggestion(null, now)).toBe(true)
  })

  it("waits for the pending suggestion and a week between suggestions", () => {
    expect(isDueForSuggestion(suggestion({ status: "PENDING" }), now)).toBe(false)
    expect(isDueForSuggestion(suggestion({ createdAt: daysAgo(3) }), now)).toBe(false)
    expect(isDueForSuggestion(suggestion({}), now)).toBe(true)
  })

  it("waits longer after a rejection than after an acceptance", () => {
    expect(isDueForSuggestion(suggestion({ status: "REJECTED", respondedAt: daysAgo(15) }), now)).toBe(false)
    expect(isDueForSuggestion(suggestion({ status: "REJECTED", respondedAt: daysAgo(22) }), now)).toBe(true)
    expect(isDueForSuggestion(suggestion({ status: "ACCEPTED", respondedAt: daysAgo(15) }), now)).toBe(true)
    expect(isDueForSuggestion(suggestion({ status: "ACCEPTED", respondedAt: daysAgo(10) }), now)).toBe(false)
  })
})
