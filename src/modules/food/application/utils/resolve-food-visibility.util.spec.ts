import { resolveFoodVisibility } from "./resolve-food-visibility.util"

const NUTRITION = { caloriesPer100g: 56, proteinsPer100g: 0.3, carbohydratesPer100g: 15.2, fatsPer100g: 0 }

describe("resolveFoodVisibility", () => {
  it("hides a TACO variety merged into an average food", () => {
    // Maçã Fuji: parte do alimento médio "Maçã, com casca, crua".
    expect(resolveFoodVisibility({ source: "TACO", externalId: "222", tags: [], ...NUTRITION })).toEqual({
      isHidden: true,
      hiddenReason: "MERGED_VARIETY",
    })
  })

  it("hides raw cooking ingredients from any source", () => {
    expect(
      resolveFoodVisibility({ source: "USDA", externalId: "1", tags: ["RAW_INGREDIENT"], ...NUTRITION }).hiddenReason,
    ).toBe("RAW_INGREDIENT")
  })

  it("hides uncommon TACO foods", () => {
    expect(resolveFoodVisibility({ source: "TACO", externalId: "503", tags: [], ...NUTRITION }).hiddenReason).toBe(
      "UNCOMMON",
    )
  })

  it("hides foods without nutrition data", () => {
    expect(
      resolveFoodVisibility({
        source: "TACO",
        externalId: "458",
        tags: [],
        caloriesPer100g: 0,
        proteinsPer100g: 0,
        carbohydratesPer100g: 0,
        fatsPer100g: 0,
      }).hiddenReason,
    ).toBe("NO_NUTRITION_DATA")
  })

  it("keeps everyday foods, average foods and products with the same ids from other sources visible", () => {
    expect(resolveFoodVisibility({ source: "TACO", externalId: "1", tags: [], ...NUTRITION }).isHidden).toBe(false)
    expect(resolveFoodVisibility({ source: "GENERIC", externalId: "maca-crua", tags: [], ...NUTRITION }).isHidden).toBe(
      false,
    )
    expect(resolveFoodVisibility({ source: "USDA", externalId: "222", tags: [], ...NUTRITION }).isHidden).toBe(false)
  })
})
