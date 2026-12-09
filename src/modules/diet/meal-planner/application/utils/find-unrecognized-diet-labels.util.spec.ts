import { findUnrecognizedDietLabels } from "./find-unrecognized-diet-labels.util"

describe("findUnrecognizedDietLabels", () => {
  it("returns the labels of allergies and restrictions that match no rule", () => {
    expect(findUnrecognizedDietLabels(["Amendoim", "Corante amarelo"], ["Sem lactose", "Dieta X"])).toEqual([
      "Corante amarelo",
      "Dieta X",
    ])
  })
})
