import { resolveDailyMacroTarget } from "./resolve-daily-macro-target.util"

const macroTarget = {
  id: "macro-target-1",
  calories: 2000,
  proteinsInGrams: 150,
  carbohydratesInGrams: 200,
  fatsInGrams: 60,
  fibersInGrams: 28,
  addedSugarsInGrams: 50,
  totalSugarsInGrams: 90,
  trainingDayCalorieDelta: 140,
  restDayCalorieDelta: -180,
}

describe("resolveDailyMacroTarget", () => {
  it("uses the average target when training day targets are off", () => {
    expect(resolveDailyMacroTarget({ macroTarget, usesTrainingDayTargets: false, isTrainingDay: true })).toMatchObject({
      calories: 2000,
      carbohydratesInGrams: 200,
    })
  })

  it("moves the session energy into carbohydrates", () => {
    expect(resolveDailyMacroTarget({ macroTarget, usesTrainingDayTargets: true, isTrainingDay: true })).toMatchObject({
      calories: 2140,
      carbohydratesInGrams: 235,
      proteinsInGrams: 150,
    })
    expect(resolveDailyMacroTarget({ macroTarget, usesTrainingDayTargets: true, isTrainingDay: false })).toMatchObject({
      calories: 1820,
      carbohydratesInGrams: 155,
    })
  })

  it("never makes carbohydrates negative", () => {
    const lowCarb = { ...macroTarget, carbohydratesInGrams: 20 }

    expect(
      resolveDailyMacroTarget({ macroTarget: lowCarb, usesTrainingDayTargets: true, isTrainingDay: false }),
    ).toMatchObject({ carbohydratesInGrams: 0, calories: 1920 })
  })
})
