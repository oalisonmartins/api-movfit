import type { MacroTargetCalculationInput } from "../types/macro-target-calculation.type"
import { calculateMacroTarget } from "./calculate-macro-target.util"

const input: MacroTargetCalculationInput = {
  age: 30,
  biologicalSex: "MALE",
  weightInKg: 80,
  heightInCm: 180,
  goal: "LOSE_FAT",
  activityLevel: "MODERATELY_ACTIVE",
  bodyFatPercentage: null,
  averageDailySteps: null,
  training: { sessionsPerWeek: 4, sessionDurationInMinutes: 60, style: null, weeklyCardioMinutes: null },
  weightGoal: { pace: null, targetWeightInKg: null, weeksUntilTargetDate: null },
  health: { reproductiveStatus: "NONE", pregnancyTrimester: null, hasDiabetes: false, hasKidneyDisease: false },
  calibrationAdjustmentInKcal: 0,
}

describe("calculateMacroTarget", () => {
  it("combines basal rate, routine, training and the weight pace", () => {
    const target = calculateMacroTarget(input)

    expect(target).toMatchObject({
      basalMetabolicRateInKcal: 1780,
      formulaMaintenanceInKcal: 2675,
      maintenanceInKcal: 2675,
      expectedWeeklyWeightChangeInKg: -0.6,
      calories: 2015,
      proteinsInGrams: 160,
      trainingDayCalorieDelta: 137,
      restDayCalorieDelta: -183,
    })
  })

  it("applies the accepted calibration to the maintenance", () => {
    const target = calculateMacroTarget({ ...input, calibrationAdjustmentInKcal: -150 })

    expect(target.formulaMaintenanceInKcal).toBe(2675)
    expect(target.maintenanceInKcal).toBe(2525)
    expect(target.calories).toBe(1894)
  })

  it("gives the whole session energy to an unplanned training day", () => {
    const target = calculateMacroTarget({ ...input, training: { ...input.training, sessionsPerWeek: 0 } })

    expect(target.trainingDayCalorieDelta).toBe(320)
    expect(target.restDayCalorieDelta).toBe(-0)
  })
})
