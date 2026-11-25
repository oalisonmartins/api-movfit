import { searchHouseholdPortions } from "./search-household-portions.util"

const option = (grams: number) => ({ grams, householdMeasure: null, unnaturalness: 0 })
const BASE = { scales: [100, 10], weights: [1, 1], minimumOnly: [false, false], regularization: 0, stability: 0 }

describe("searchHouseholdPortions", () => {
  it("compensates the rounding of one food with another", () => {
    // A: 1 kcal/g em passos de 100 g; B: 1 kcal/g em passos de 10 g. Meta 250 kcal: 200 g de A + 50 g de B.
    const [first, second] = searchHouseholdPortions({
      ...BASE,
      variables: [
        {
          options: [100, 200, 300].map(option),
          nutrientsPerGram: [1, 0],
          continuousGrams: 220,
          typicalGrams: 100,
          currentGrams: null,
        },
        {
          options: [10, 20, 30, 40, 50, 60].map(option),
          nutrientsPerGram: [1, 0],
          continuousGrams: 30,
          typicalGrams: 30,
          currentGrams: null,
        },
      ],
      target: [250, 0],
    })

    expect(first.grams + second.grams).toBe(250)
  })

  it("keeps what the person is seeing when another choice is nutritionally the same", () => {
    const [chosen] = searchHouseholdPortions({
      ...BASE,
      stability: 1,
      variables: [
        {
          options: [80, 120].map(option),
          nutrientsPerGram: [1, 0],
          continuousGrams: 100,
          typicalGrams: 100,
          currentGrams: 120,
        },
      ],
      target: [100, 0],
    })

    expect(chosen.grams).toBe(120)
  })

  it("prefers the natural measure as a tie-breaker", () => {
    const [chosen] = searchHouseholdPortions({
      ...BASE,
      variables: [
        {
          options: [
            { grams: 100, householdMeasure: null, unnaturalness: 0.01 },
            { grams: 100, householdMeasure: null, unnaturalness: 0 },
          ],
          nutrientsPerGram: [1, 0],
          continuousGrams: 100,
          typicalGrams: 100,
          currentGrams: null,
        },
      ],
      target: [100, 0],
    })

    expect(chosen.unnaturalness).toBe(0)
  })

  it("returns nothing without foods", () => {
    expect(searchHouseholdPortions({ ...BASE, variables: [], target: [100, 0] })).toEqual([])
  })
})
