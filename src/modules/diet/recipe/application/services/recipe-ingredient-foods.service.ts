import { Injectable } from "@nestjs/common"
import { calculateFoodPortionMacros } from "src/modules/diet/application/utils/calculate-food-portion-macros.util"
import { assertUniqueRecipeIngredientFoods } from "src/modules/diet/application/validators/assert-unique-recipe-ingredient-foods.validator"
import { CreateRecipeInput } from "src/modules/diet/recipe/domain/repositories/types/create-recipe.type"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { BuildRecipeIngredientFoodsInput } from "../types/recipe-ingredient-foods.type"

/**
 * Valida os ingredientes de uma receita e os resolve em porções com macros prontos para
 * persistência. Compartilhado pela criação e atualização de receitas e pela criação de
 * receitas dentro de uma refeição.
 */
@Injectable()
export class RecipeIngredientFoodsService {
  constructor(private readonly foodRepository: FoodRepository) {}

  async build({
    language,
    ingredientFoods,
  }: BuildRecipeIngredientFoodsInput): Promise<CreateRecipeInput["ingredientFoods"]> {
    assertUniqueRecipeIngredientFoods(ingredientFoods)

    return Promise.all(
      ingredientFoods.map(async ({ foodId, amountInGrams }) => {
        const food = await this.foodRepository.findOne(language, foodId)

        if (!food) {
          throw new FoodNotFoundError()
        }

        return {
          foodId: food.id,
          amountInGrams,
          ...calculateFoodPortionMacros({ food, amountInGrams }),
        }
      }),
    )
  }
}
