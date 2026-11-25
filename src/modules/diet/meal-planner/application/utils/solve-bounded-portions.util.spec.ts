import { solveBoundedPortions } from "./solve-bounded-portions.util"

const SCALES = [100, 10]
const WEIGHTS = [1, 1]

describe("solveBoundedPortions", () => {
  it("finds the exact combination when it is reachable inside the bounds", () => {
    // Alimento A: 2 kcal e 0,1 g de proteína por grama; B: 1 kcal e 0,3 g de proteína por grama.
    const grams = solveBoundedPortions({
      variables: [
        { nutrientsPerGram: [2, 0.1], minGrams: 0, maxGrams: 500, typicalGrams: 100 },
        { nutrientsPerGram: [1, 0.3], minGrams: 0, maxGrams: 500, typicalGrams: 100 },
      ],
      target: [500, 40],
      scales: SCALES,
      weights: WEIGHTS,
      regularization: 0,
    })

    // 2a + b = 500 e 0,1a + 0,3b = 40 → a = 220, b = 60.
    expect(grams[0]).toBeCloseTo(220, 1)
    expect(grams[1]).toBeCloseTo(60, 1)
  })

  it("respects the bounds when the target asks for more", () => {
    const [grams] = solveBoundedPortions({
      variables: [{ nutrientsPerGram: [1, 0], minGrams: 10, maxGrams: 150, typicalGrams: 50 }],
      target: [1000, 0],
      scales: SCALES,
      weights: WEIGHTS,
      regularization: 0,
    })

    expect(grams).toBe(150)
  })

  it("keeps the minimum portion when the fixed items already exceed the target", () => {
    const [grams] = solveBoundedPortions({
      variables: [{ nutrientsPerGram: [1, 0], minGrams: 20, maxGrams: 150, typicalGrams: 50 }],
      target: [-200, 0],
      scales: SCALES,
      weights: WEIGHTS,
      regularization: 0,
    })

    expect(grams).toBe(20)
  })

  it("splits between equivalent foods instead of using only one", () => {
    const grams = solveBoundedPortions({
      variables: [
        { nutrientsPerGram: [1, 0], minGrams: 0, maxGrams: 500, typicalGrams: 100 },
        { nutrientsPerGram: [1, 0], minGrams: 0, maxGrams: 500, typicalGrams: 100 },
      ],
      target: [300, 0],
      scales: SCALES,
      weights: WEIGHTS,
      regularization: 0.05,
    })

    expect(grams[0]).toBeCloseTo(grams[1], 1)
    expect(grams[0] + grams[1]).toBeGreaterThan(290)
  })

  it("does not count going over a minimum-only nutrient as an error", () => {
    // Alimento com 1 kcal e 0,2 g de fibra por grama: a meta de 300 kcal passa dos 20 g de fibra, e tudo bem.
    const [grams] = solveBoundedPortions({
      variables: [{ nutrientsPerGram: [1, 0.2], minGrams: 0, maxGrams: 500, typicalGrams: 100 }],
      target: [300, 20],
      scales: SCALES,
      weights: WEIGHTS,
      regularization: 0,
      minimumOnly: [false, true],
    })

    expect(grams).toBeCloseTo(300, 1)
  })
})
