import { calculateTrainingEnergy } from "./calculate-training-energy.util"

describe("calculateTrainingEnergy", () => {
  const base = { weightInKg: 80, sessionsPerWeek: 4, sessionDurationInMinutes: 60, weeklyCardioMinutes: null }

  it("defaults to strength training without a declared style", () => {
    const energy = calculateTrainingEnergy({ ...base, style: null, isCardioCountedInSteps: false })

    expect(energy.sessionEnergyInKcal).toBe(320)
    expect(energy.dailyAverageInKcal).toBeCloseTo(182.86, 2)
  })

  it("adds the weekly extra cardio", () => {
    const energy = calculateTrainingEnergy({
      ...base,
      style: "STRENGTH",
      weeklyCardioMinutes: 120,
      isCardioCountedInSteps: false,
    })

    expect(energy.dailyAverageInKcal).toBeCloseTo(320, 2)
  })

  it("skips the extra cardio when steps already count it", () => {
    const energy = calculateTrainingEnergy({
      ...base,
      style: "STRENGTH",
      weeklyCardioMinutes: 120,
      isCardioCountedInSteps: true,
    })

    expect(energy.dailyAverageInKcal).toBeCloseTo(182.86, 2)
  })

  it("spends more on cardio sessions", () => {
    expect(
      calculateTrainingEnergy({ ...base, style: "CARDIO", isCardioCountedInSteps: false }).sessionEnergyInKcal,
    ).toBe(480)
  })
})
