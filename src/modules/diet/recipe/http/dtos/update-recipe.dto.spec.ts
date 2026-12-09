import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { UpdateRecipeRequestDto } from "./update-recipe.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(UpdateRecipeRequestDto, body)).map(error => error.property)

describe("UpdateRecipeRequestDto null handling", () => {
  it.each(["name", "ingredientFoods"])("rejects null on the non-nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).toContain(field)
  })

  it.each(["description", "coverImageUrl", "category"])("still accepts null on the nullable field %s", field => {
    expect(invalidProperties({ [field]: null })).not.toContain(field)
  })
})
