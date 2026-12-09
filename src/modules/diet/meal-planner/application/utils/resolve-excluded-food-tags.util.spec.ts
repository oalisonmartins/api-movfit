import { resolveExcludedFoodTags } from "./resolve-excluded-food-tags.util"

describe("resolveExcludedFoodTags", () => {
  it("maps the app labels of allergies and restrictions", () => {
    expect(
      resolveExcludedFoodTags({
        dietType: "STANDARD",
        allergies: ["Amendoim", "Frutos do mar", "Castanhas"],
        restrictions: ["Sem lactose", "Sem carne vermelha", "Baixo sódio"],
      }),
    ).toEqual([
      "CONTAINS_FISH_OR_SEAFOOD",
      "CONTAINS_LACTOSE",
      "CONTAINS_PEANUT",
      "CONTAINS_RED_MEAT",
      "CONTAINS_TREE_NUTS",
      "HIGH_SODIUM",
    ])
  })

  it("understands english and spanish labels", () => {
    expect(
      resolveExcludedFoodTags({ dietType: "STANDARD", allergies: ["Egg", "Leche"], restrictions: ["Sin gluten"] }),
    ).toEqual(["CONTAINS_EGG", "CONTAINS_GLUTEN", "CONTAINS_MILK"])
  })

  it("excludes animal foods by diet type", () => {
    expect(resolveExcludedFoodTags({ dietType: "VEGAN", allergies: [], restrictions: [] })).toEqual(["ANIMAL_ORIGIN"])
    expect(resolveExcludedFoodTags({ dietType: "PESCATARIAN", allergies: [], restrictions: [] })).toEqual([
      "CONTAINS_MEAT",
    ])
  })

  it("ignores labels it does not recognize", () => {
    expect(resolveExcludedFoodTags({ dietType: "STANDARD", allergies: ["Corante amarelo"], restrictions: [] })).toEqual(
      [],
    )
  })

  it.each([
    ["lactose", "CONTAINS_LACTOSE"],
    ["intolerância à lactose", "CONTAINS_LACTOSE"],
    ["lactose intolerance", "CONTAINS_LACTOSE"],
    ["intolerancia a la lactosa", "CONTAINS_LACTOSE"],
    ["crustáceos", "CONTAINS_FISH_OR_SEAFOOD"],
    ["crustaceans", "CONTAINS_FISH_OR_SEAFOOD"],
    ["amêndoas", "CONTAINS_TREE_NUTS"],
    ["almonds", "CONTAINS_TREE_NUTS"],
    ["almendras", "CONTAINS_TREE_NUTS"],
    ["avelã", "CONTAINS_TREE_NUTS"],
    ["hazelnuts", "CONTAINS_TREE_NUTS"],
    ["avellanas", "CONTAINS_TREE_NUTS"],
  ])("excludes foods for the allergy %s", (label, tag) => {
    expect(resolveExcludedFoodTags({ dietType: "STANDARD", allergies: [label], restrictions: [] })).toEqual([tag])
  })
})
