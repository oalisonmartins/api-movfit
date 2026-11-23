import { resolveNonExerciseActivityFactor } from "./resolve-non-exercise-activity-factor.util"

describe("resolveNonExerciseActivityFactor", () => {
  it("uses the declared routine without step data", () => {
    expect(resolveNonExerciseActivityFactor({ activityLevel: "SEDENTARY", averageDailySteps: null })).toBe(1.2)
    expect(resolveNonExerciseActivityFactor({ activityLevel: "VERY_ACTIVE", averageDailySteps: null })).toBe(1.55)
  })

  it("prefers the average daily steps when available", () => {
    expect(resolveNonExerciseActivityFactor({ activityLevel: "SEDENTARY", averageDailySteps: 8000 })).toBe(1.4)
    expect(resolveNonExerciseActivityFactor({ activityLevel: "EXTREMELY_ACTIVE", averageDailySteps: 3000 })).toBe(1.2)
    expect(resolveNonExerciseActivityFactor({ activityLevel: "SEDENTARY", averageDailySteps: 15000 })).toBe(1.6)
  })
})
