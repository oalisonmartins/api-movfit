import { type ClassifyFoodInput, classifyFood } from "./classify-food.util"

const makeInput = (overrides: Partial<ClassifyFoodInput>): ClassifyFoodInput => ({
  source: "TACO",
  externalId: null,
  names: { pt: "" },
  caloriesPer100g: 100,
  proteinsPer100g: 5,
  carbohydratesPer100g: 10,
  fatsPer100g: 2,
  totalSugarsPer100g: null,
  addedSugarsPer100g: null,
  ...overrides,
})

describe("classifyFood", () => {
  it("takes the category of an average food from its group", () => {
    expect(
      classifyFood(makeInput({ source: "GENERIC", externalId: "feijao-cozido", names: { pt: "Feijão, cozido" } }))
        .category,
    ).toBe("LEGUMES")
  })

  it("uses the TACO group of the external id", () => {
    expect(classifyFood(makeInput({ externalId: "3", names: { pt: "Arroz, tipo 1, cozido" } }))).toEqual({
      category: "CEREALS_AND_GRAINS",
      tags: [],
    })
  })

  it("marks red meat, animal origin and raw ingredients", () => {
    const { category, tags } = classifyFood(
      makeInput({ externalId: "345", names: { pt: "Carne, bovina, contra-filé, sem gordura, cru" } }),
    )

    expect(category).toBe("MEATS")
    expect(tags).toEqual(["ANIMAL_ORIGIN", "CONTAINS_MEAT", "CONTAINS_RED_MEAT", "RAW_INGREDIENT"])
  })

  it("does not mark poultry as red meat", () => {
    const { tags } = classifyFood(makeInput({ externalId: "410", names: { pt: "Frango, peito, sem pele, grelhado" } }))

    expect(tags).toContain("CONTAINS_MEAT")
    expect(tags).not.toContain("CONTAINS_RED_MEAT")
  })

  it("refines processed meats inside the TACO meat group", () => {
    const { category, tags } = classifyFood(makeInput({ externalId: "421", names: { pt: "Lingüiça, porco, crua" } }))

    expect(category).toBe("PROCESSED_MEATS")
    expect(tags).toEqual(expect.arrayContaining(["HIGH_SODIUM", "ULTRA_PROCESSED"]))
  })

  it("marks dairy as milk and lactose", () => {
    const { tags } = classifyFood(makeInput({ externalId: "458", names: { pt: "Leite, de vaca, integral" } }))

    expect(tags).toEqual(["ANIMAL_ORIGIN", "CONTAINS_LACTOSE", "CONTAINS_MILK"])
  })

  it("does not read plant names as animal ingredients", () => {
    expect(classifyFood(makeInput({ externalId: "115", names: { pt: "Couve, manteiga, crua" } })).tags).toEqual([])
    expect(classifyFood(makeInput({ externalId: "584", names: { pt: "Soja, queijo (tofu)" } })).tags).toEqual([
      "CONTAINS_SOY",
    ])
  })

  it("treats pão de queijo as a cereal with milk and egg and without gluten", () => {
    const { category, tags } = classifyFood(makeInput({ externalId: "140", names: { pt: "Pão, de queijo, assado" } }))

    expect(category).toBe("CEREALS_AND_GRAINS")
    expect(tags).toEqual(expect.arrayContaining(["CONTAINS_MILK", "CONTAINS_EGG"]))
    expect(tags).not.toContain("CONTAINS_GLUTEN")
  })

  it("keeps oats edible raw but flags them as containing gluten", () => {
    expect(classifyFood(makeInput({ externalId: "7", names: { pt: "Aveia, flocos, crua" } })).tags).toEqual([
      "CONTAINS_GLUTEN",
    ])
  })

  it("ignores sugar words that do not mean added sugar", () => {
    expect(
      classifyFood(makeInput({ externalId: "295", names: { pt: "Dourada de água doce, fresca" } })).tags,
    ).not.toContain("HIGH_SUGAR")
  })

  it("treats fresh fish as raw but cooked fresh pasta as ready to eat", () => {
    expect(
      classifyFood(makeInput({ externalId: "295", names: { pt: "Dourada de água doce, fresca" } })).tags,
    ).toContain("RAW_INGREDIENT")
    expect(
      classifyFood(makeInput({ externalId: "37", names: { pt: "Lasanha, massa fresca, cozida" } })).tags,
    ).not.toContain("RAW_INGREDIENT")
  })

  it("marks offal and fried foods", () => {
    expect(
      classifyFood(makeInput({ externalId: "355", names: { pt: "Carne, bovina, fígado, grelhado" } })).tags,
    ).toContain("OFFAL")
    expect(classifyFood(makeInput({ externalId: "56", names: { pt: "Pastel, de carne, frito" } })).tags).toContain(
      "FRIED",
    )
  })

  it("marks sweetened dairy as high sugar", () => {
    expect(classifyFood(makeInput({ externalId: "451", names: { pt: "Iogurte, sabor morango" } })).tags).toContain(
      "HIGH_SUGAR",
    )
    expect(classifyFood(makeInput({ externalId: "448", names: { pt: "Iogurte, natural" } })).tags).not.toContain(
      "HIGH_SUGAR",
    )
  })

  it("does not flag refined soy oil as a soy allergen", () => {
    expect(
      classifyFood(makeInput({ externalId: "61", names: { pt: "Pipoca, com óleo de soja, sem sal" } })).tags,
    ).not.toContain("CONTAINS_SOY")
  })

  it("classifies catalog foods by keywords and added sugar", () => {
    const { category, tags } = classifyFood(
      makeInput({ source: "OPENFOODFACTS", names: { pt: "Biscoito recheado de chocolate" }, addedSugarsPer100g: 30 }),
    )

    expect(category).toBe("SWEETS")
    expect(tags).toEqual(expect.arrayContaining(["HIGH_SUGAR", "CONTAINS_GLUTEN", "ULTRA_PROCESSED"]))
  })

  it("infers oils from the macros when the name says nothing", () => {
    expect(
      classifyFood(
        makeInput({
          source: "USDA",
          names: { en: "Ghee" },
          caloriesPer100g: 880,
          fatsPer100g: 99.5,
          proteinsPer100g: 0,
        }),
      ).category,
    ).toBe("FATS_AND_OILS")
  })
})
