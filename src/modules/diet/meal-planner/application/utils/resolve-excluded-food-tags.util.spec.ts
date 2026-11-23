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
})
