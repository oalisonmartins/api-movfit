import { Injectable } from "@nestjs/common"
import { calculateFoodPortionMacros } from "src/modules/diet/application/utils/calculate-food-portion-macros.util"
import { assertUniqueRecipeIngredientFoods } from "src/modules/diet/application/validators/assert-unique-recipe-ingredient-foods.validator"
import { CreateRecipeInput } from "src/modules/diet/recipe/domain/repositories/types/create-recipe.type"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { toGrams } from "src/shared/utils/to-grams.util"
import { BuildRecipeIngredientFoodsInput } from "../types/recipe-ingredient-foods.type"

@Injectable()
export class RecipeIngredientFoodsService {
  constructor(private readonly foodRepository: FoodRepository) {}

  async build({
    language,
    unitSystem,
    ingredientFoods,
  }: BuildRecipeIngredientFoodsInput): Promise<CreateRecipeInput["ingredientFoods"]> {
    assertUniqueRecipeIngredientFoods(ingredientFoods)

    return this.resolve({ language, unitSystem, ingredientFoods })
  }

  /** Resolve os alimentos com uma única consulta, qualquer que seja a quantidade. */
  async resolve({ language, unitSystem, ingredientFoods }: BuildRecipeIngredientFoodsInput) {
    const foods = await this.foodRepository.findManyByIds(language, [
      ...new Set(ingredientFoods.map(item => item.foodId)),
    ])
    const foodsById = new Map(foods.map(food => [food.id, food]))

    return ingredientFoods.map(({ foodId, amount }) => {
      const food = foodsById.get(foodId)

      if (!food) {
        throw new FoodNotFoundError()
      }

      const amountInGrams = toGrams(amount, unitSystem)

      return {
        foodId: food.id,
        amountInGrams,
        ...calculateFoodPortionMacros({ food, amountInGrams }),
      }
    })
  }
}
