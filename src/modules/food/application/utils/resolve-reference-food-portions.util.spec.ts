import { resolveReferenceFoodPortions } from "./resolve-reference-food-portions.util"

describe("resolveReferenceFoodPortions", () => {
  it("returns the household measures with the first one as default", () => {
    expect(
      resolveReferenceFoodPortions({ names: { pt: "Arroz, tipo 1, cozido" }, category: "CEREALS_AND_GRAINS" }),
    ).toEqual([
      { unit: "TABLESPOON", gramsPerUnit: 25, isDefault: true },
      { unit: "SERVING_SPOON", gramsPerUnit: 45, isDefault: false },
    ])
  })

  it("matches the most specific rule first", () => {
    const [portion] = resolveReferenceFoodPortions({
      names: { pt: "Torrada, pão francês" },
      category: "CEREALS_AND_GRAINS",
    })

    expect(portion).toEqual({ unit: "UNIT", gramsPerUnit: 10, isDefault: true })
  })

  it("respects the category guard of the rule", () => {
    expect(
      resolveReferenceFoodPortions({ names: { pt: "Refrigerante, tipo laranja" }, category: "BEVERAGES" })[0]?.unit,
    ).toBe("GLASS")
    expect(
      resolveReferenceFoodPortions({ names: { pt: "Amêndoa, torrada, salgada" }, category: "NUTS_AND_SEEDS" })[0],
    ).toEqual({
      unit: "TABLESPOON",
      gramsPerUnit: 10,
      isDefault: true,
    })
  })

  it("uses fillets for cooked meats and ladles for cooked beans", () => {
    expect(
      resolveReferenceFoodPortions({ names: { pt: "Frango, peito, sem pele, grelhado" }, category: "MEATS" })[0]?.unit,
    ).toBe("FILLET")
    expect(resolveReferenceFoodPortions({ names: { pt: "Feijão, carioca, cozido" }, category: "LEGUMES" })[0]).toEqual({
      unit: "LADLE",
      gramsPerUnit: 86,
      isDefault: true,
    })
  })

  it("returns nothing for foods without a known measure", () => {
    expect(resolveReferenceFoodPortions({ names: { pt: "Alface, lisa, crua" }, category: "VEGETABLES" })).toEqual([])
  })
})
