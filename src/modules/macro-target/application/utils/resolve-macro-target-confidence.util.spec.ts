import { resolveMacroTargetConfidence } from "./resolve-macro-target-confidence.util"

const none = {
  hasBodyFatPercentage: false,
  hasDailySteps: false,
  hasTrainingStyle: false,
  hasWeightChangePace: false,
  isCalibrated: false,
}

describe("resolveMacroTargetConfidence", () => {
  it("is low with only the basic data", () => {
    expect(resolveMacroTargetConfidence(none)).toEqual({
      level: "LOW",
      missingData: [
        "BODY_FAT_PERCENTAGE",
        "DAILY_STEPS",
        "TRAINING_STYLE",
        "WEIGHT_CHANGE_PACE",
        "EVOLUTION_CALIBRATION",
      ],
    })
  })

  it("is medium with at least two precision data", () => {
    expect(resolveMacroTargetConfidence({ ...none, hasBodyFatPercentage: true, hasDailySteps: true }).level).toBe(
      "MEDIUM",
    )
  })

  it("is high once calibrated by the evolution", () => {
    const confidence = resolveMacroTargetConfidence({ ...none, isCalibrated: true })

    expect(confidence.level).toBe("HIGH")
    expect(confidence.missingData).not.toContain("EVOLUTION_CALIBRATION")
  })
})
