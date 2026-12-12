import { resolveFoodBaseName } from "./resolve-food-base-name.util"

describe("resolveFoodBaseName", () => {
  it("gives different preparations of a food the same base", () => {
    expect(resolveFoodBaseName("Batata, inglesa, cozida")).toBe("batata")
    expect(resolveFoodBaseName("Batata, inglesa, frita")).toBe("batata")
    expect(resolveFoodBaseName("Potatoes, french fried, frozen")).toBe("potatoes")
  })

  it("uses the whole name when it has no comma", () => {
    expect(resolveFoodBaseName("Pão de queijo")).toBe("pao de queijo")
  })
})
