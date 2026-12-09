import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { CreateRecipeRequestDto } from "./create-recipe.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(CreateRecipeRequestDto, body)).map(error => error.property)

const food = { foodId: "3f2b8f0e-4c1a-4b8e-9a52-1d2c3e4f5a6b", amount: 100 }
const recipe = (overrides: object = {}) => ({ name: "Panqueca", ingredientFoods: [food], ...overrides })

describe("CreateRecipeRequestDto limits", () => {
  it("accepts a recipe at the limits", () => {
    const body = recipe({
      name: "x".repeat(100),
      description: "x".repeat(1000),
      category: "x".repeat(100),
      ingredientFoods: Array.from({ length: 50 }, () => food),
    })

    expect(invalidProperties(body)).toEqual([])
  })

  it.each([
    ["name", recipe({ name: "x".repeat(101) })],
    ["description", recipe({ description: "x".repeat(1001) })],
    ["category", recipe({ category: "x".repeat(101) })],
    ["ingredientFoods", recipe({ ingredientFoods: Array.from({ length: 51 }, () => food) })],
  ])("rejects %s over the limit", (field, body) => {
    expect(invalidProperties(body)).toContain(field)
  })
})
