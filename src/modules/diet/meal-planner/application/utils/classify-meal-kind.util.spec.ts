import { classifyMealKind } from "./classify-meal-kind.util"

const at = (hours: number, minutes = 0) => hours * 3600 + minutes * 60

describe("classifyMealKind", () => {
  it.each([
    [at(7), "BREAKFAST"],
    [at(10, 15), "MORNING_SNACK"],
    [at(12, 30), "LUNCH"],
    [at(16), "AFTERNOON_SNACK"],
    [at(20), "DINNER"],
    [at(22, 30), "SUPPER"],
    [at(1), "SUPPER"],
  ])("classifies %i seconds as %s", (seconds, kind) => {
    expect(classifyMealKind(seconds)).toBe(kind)
  })
})
