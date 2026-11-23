import { calculateCalibrationSuggestion } from "./calculate-calibration-suggestion.util"

const base = {
  formulaMaintenanceInKcal: 2600,
  maintenanceInKcal: 2600,
  currentAdjustmentInKcal: 0,
  currentCalories: 2000,
}

describe("calculateCalibrationSuggestion", () => {
  it("does not suggest small changes", () => {
    expect(
      calculateCalibrationSuggestion({ ...base, observedWeeklyWeightChangeInKg: -0.2, averageDailyIntakeInKcal: 2300 }),
    ).toBeNull()
  })

  it("uses the energy balance with logged intake, limited by step", () => {
    expect(
      calculateCalibrationSuggestion({ ...base, observedWeeklyWeightChangeInKg: 0, averageDailyIntakeInKcal: 2200 }),
    ).toEqual({ method: "INTAKE_BALANCE", suggestedAdjustmentInKcal: -150, expectedWeeklyWeightChangeInKg: -0.545 })
  })

  it("uses the weight trend without logged intake", () => {
    expect(
      calculateCalibrationSuggestion({ ...base, observedWeeklyWeightChangeInKg: -0.1, averageDailyIntakeInKcal: null }),
    ).toMatchObject({ method: "WEIGHT_TREND", suggestedAdjustmentInKcal: -150 })
  })

  it("raises the maintenance when losing faster than expected", () => {
    expect(
      calculateCalibrationSuggestion({ ...base, observedWeeklyWeightChangeInKg: -1, averageDailyIntakeInKcal: null }),
    ).toMatchObject({ suggestedAdjustmentInKcal: 150 })
  })
})
