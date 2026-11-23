import type { CalculateHydrationGoalInput } from "../types/hydration-goal.type"
import { calculateHydrationGoal } from "./calculate-hydration-goal.util"

const input: CalculateHydrationGoalInput = {
  age: 30,
  biologicalSex: "MALE",
  weightInKg: 90,
  heightInCm: 185,
  sweatLevel: null,
  trainingStyle: null,
  trainingMinutes: 0,
  reproductiveStatus: "NONE",
  fluidRestrictionInMl: null,
  climateAdjustmentInMl: null,
}

describe("calculateHydrationGoal", () => {
  it("uses 80% of 35 ml/kg as the beverage base", () => {
    expect(calculateHydrationGoal(input)).toEqual({
      dailyGoalInMl: 2520,
      baseGoalInMl: 2520,
      trainingAdjustmentInMl: 0,
      reproductiveAdjustmentInMl: 0,
      climateAdjustmentInMl: null,
    })
  })

  it("never goes below the EFSA reference", () => {
    expect(
      calculateHydrationGoal({ ...input, biologicalSex: "FEMALE", weightInKg: 50, heightInCm: 160 }).baseGoalInMl,
    ).toBe(1600)
    expect(calculateHydrationGoal({ ...input, age: 11, weightInKg: 35, heightInCm: 145 }).baseGoalInMl).toBe(1680)
  })

  it("uses the adjusted weight with obesity instead of growing linearly", () => {
    expect(calculateHydrationGoal({ ...input, weightInKg: 140, heightInCm: 170 }).baseGoalInMl).toBe(2780)
  })

  it("adds the training of the day by duration, sweat and style", () => {
    const goal = calculateHydrationGoal({ ...input, trainingMinutes: 60, sweatLevel: "HIGH", trainingStyle: "CARDIO" })

    expect(goal.trainingAdjustmentInMl).toBe(1130)
    expect(goal.dailyGoalInMl).toBe(3650)
  })

  it("adds pregnancy, lactation and climate", () => {
    const goal = calculateHydrationGoal({
      ...input,
      biologicalSex: "FEMALE",
      weightInKg: 60,
      heightInCm: 165,
      reproductiveStatus: "LACTATING",
      climateAdjustmentInMl: 500,
    })

    expect(goal).toMatchObject({ baseGoalInMl: 1680, reproductiveAdjustmentInMl: 700, dailyGoalInMl: 2880 })
  })

  it("follows a prescribed fluid restriction without additions", () => {
    expect(
      calculateHydrationGoal({ ...input, fluidRestrictionInMl: 1500, trainingMinutes: 60, climateAdjustmentInMl: 500 }),
    ).toMatchObject({ dailyGoalInMl: 1500, trainingAdjustmentInMl: 0, climateAdjustmentInMl: 0 })
  })
})
