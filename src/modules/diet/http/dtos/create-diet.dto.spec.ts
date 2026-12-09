import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { CreateDietRequestDto } from "./create-diet.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(CreateDietRequestDto, body)).map(error => error.property)

const FOOD_ID = "3f2b8f0e-4c1a-4b8e-9a52-1d2c3e4f5a6b"
const food = { foodId: FOOD_ID, amount: 100 }
const meal = (overrides: object = {}) => ({
  name: "Almoço",
  scheduledTimeInSeconds: 43200,
  foods: [food],
  ...overrides,
})
const repeat = <T>(item: T, times: number): T[] => Array.from({ length: times }, () => item)

describe("CreateDietRequestDto limits", () => {
  it("accepts a realistic diet at the limits", () => {
    const body = {
      name: "x".repeat(100),
      meals: repeat(
        meal({
          foods: repeat(food, 30),
          recipes: repeat({ name: "Panqueca", description: "x".repeat(1000), ingredientFoods: repeat(food, 50) }, 10),
        }),
        12,
      ),
    }

    expect(invalidProperties(body)).toEqual([])
  })

  it.each([
    ["more than 12 meals", { meals: repeat(meal(), 13) }],
    ["a diet name over 100 characters", { name: "x".repeat(101), meals: [meal()] }],
    ["a meal name over 100 characters", { meals: [meal({ name: "x".repeat(101) })] }],
    ["more than 30 foods in a meal", { meals: [meal({ foods: repeat(food, 31) })] }],
    ["more than 10 recipes in a meal", { meals: [meal({ recipes: repeat({ recipeId: FOOD_ID }, 11) })] }],
    [
      "more than 50 ingredients in a recipe",
      { meals: [meal({ recipes: [{ name: "Panqueca", ingredientFoods: repeat(food, 51) }] })] },
    ],
    [
      "a recipe description over 1000 characters",
      { meals: [meal({ recipes: [{ name: "Panqueca", description: "x".repeat(1001), ingredientFoods: [food] }] })] },
    ],
  ])("rejects %s", (_label, body) => {
    expect(invalidProperties(body)).toContain(Object.keys(body)[0] === "name" ? "name" : "meals")
  })
})
