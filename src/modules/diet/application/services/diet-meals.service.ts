import { Injectable } from "@nestjs/common"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { assertUploadedImageBelongsToUser } from "src/modules/upload/application/validators/assert-uploaded-image-belongs-to-user.validator"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { toGrams } from "src/shared/utils/to-grams.util"
import { RecipeNotFoundError } from "../../recipe/application/errors/recipe-not-found.error"
import { Recipe } from "../../recipe/domain/entities/recipe.entity"
import { RecipeRepository } from "../../recipe/domain/repositories/recipe.repository"
import { DuplicatedFoodIntoMealError } from "../errors/duplicated-food-into-meal.error"
import { InvalidMealRecipeError } from "../errors/invalid-meal-recipe.error"
import { MealTimeConflictError } from "../errors/meal-time-conflict.error"
import { CreateDietMealFoodInput } from "../types/create-diet.type"
import { BuildDietMealsInput } from "../types/diet-meals.type"
import { FindExistingRecipesInput } from "../types/find-existing-recipes.type"
import { calculateFoodPortionMacros } from "../utils/calculate-food-portion-macros.util"
import { calculateMealTotalMacros } from "../utils/calculate-meal-total-macros.util"
import { sortMealsByScheduleTime } from "../utils/sort-meals-by-schedule-time.util"
import { assertExclusiveMealRecipeSource } from "../validators/assert-exclusive-meal-recipe-source.validator"
import { assertMealIsNotEmpty } from "../validators/assert-meal-is-not-empty.validator"
import { assertUniqueMealNames } from "../validators/assert-unique-meal-names.validator"
import { assertUniqueMealRecipes } from "../validators/assert-unique-meal-recipes.validator"
import { assertUniqueRecipeIngredientFoods } from "../validators/assert-unique-recipe-ingredient-foods.validator"

interface ResolveMealFoodsInput {
  language: string
  unitSystem: UnitSystem
  foods: CreateDietMealFoodInput[]
}

@Injectable()
export class DietMealsService {
  constructor(
    private readonly foodRepository: FoodRepository,
    private readonly recipeRepository: RecipeRepository,
    private readonly imageStorage: ImageStorage,
  ) {}

  async build({ userId, language, unitSystem, meals }: BuildDietMealsInput) {
    const mealsScheduleTime = meals.map(meal => meal.scheduledTimeInSeconds)

    if (new Set(mealsScheduleTime).size !== mealsScheduleTime.length) {
      throw new MealTimeConflictError()
    }

    assertUniqueMealNames(meals)

    const mealsSortedByScheduleTime = sortMealsByScheduleTime(meals)

    for (const meal of mealsSortedByScheduleTime) {
      assertMealIsNotEmpty(meal)

      const foodIds = meal.foods.map(food => food.foodId)

      if (new Set(foodIds).size !== foodIds.length) {
        throw new DuplicatedFoodIntoMealError()
      }

      const recipes = meal.recipes ?? []

      assertExclusiveMealRecipeSource(recipes)
      assertUniqueMealRecipes(recipes)

      for (const recipe of recipes) {
        assertUniqueRecipeIngredientFoods(recipe.ingredientFoods ?? [])
      }
    }

    const existingRecipesById = await this.findExistingRecipes({
      language,
      userId,
      meals: mealsSortedByScheduleTime,
    })

    return Promise.all(
      mealsSortedByScheduleTime.map(async dietMeal => {
        const recipes = dietMeal.recipes ?? []

        const [mealFoods, newRecipes] = await Promise.all([
          this.resolveFoods({ language, unitSystem, foods: dietMeal.foods }),
          Promise.all(
            recipes
              .filter(recipe => !recipe.recipeId)
              .map(async recipe => {
                if (!recipe.name || !recipe.ingredientFoods) {
                  throw new InvalidMealRecipeError()
                }

                assertUploadedImageBelongsToUser({
                  imageUrl: recipe.coverImageUrl,
                  userId,
                  imageStorage: this.imageStorage,
                })

                return {
                  name: recipe.name,
                  description: recipe.description ?? null,
                  coverImageUrl: recipe.coverImageUrl ?? null,
                  category: recipe.category ?? null,
                  ingredientFoods: await this.resolveFoods({ language, unitSystem, foods: recipe.ingredientFoods }),
                }
              }),
          ),
        ])

        const existingRecipeIds = recipes
          .map(recipe => recipe.recipeId)
          .filter((recipeId): recipeId is string => Boolean(recipeId))

        const existingRecipesIngredientFoods = existingRecipeIds.flatMap(
          recipeId => existingRecipesById.get(recipeId)?.ingredientFoods ?? [],
        )

        const newRecipesIngredientFoods = newRecipes.flatMap(recipe => recipe.ingredientFoods)

        return {
          name: dietMeal.name,
          scheduledTimeInSeconds: dietMeal.scheduledTimeInSeconds,
          foods: mealFoods,
          existingRecipeIds,
          newRecipes,
          ...calculateMealTotalMacros([...mealFoods, ...newRecipesIngredientFoods, ...existingRecipesIngredientFoods]),
        }
      }),
    )
  }

  private async findExistingRecipes({
    language,
    userId,
    meals,
  }: FindExistingRecipesInput): Promise<Map<string, Recipe>> {
    const recipeIds = [
      ...new Set(
        meals
          .flatMap(meal => meal.recipes ?? [])
          .map(recipe => recipe.recipeId)
          .filter((recipeId): recipeId is string => Boolean(recipeId)),
      ),
    ]

    if (!recipeIds.length) {
      return new Map()
    }

    const recipes = await this.recipeRepository.findManyByIds({ language, userId, recipeIds })

    if (recipes.length !== recipeIds.length) {
      throw new RecipeNotFoundError()
    }

    return new Map(recipes.map(recipe => [recipe.id, recipe]))
  }

  private async resolveFoods({ language, unitSystem, foods }: ResolveMealFoodsInput) {
    return Promise.all(
      foods.map(async ({ foodId, amount }) => {
        const amountInGrams = toGrams(amount, unitSystem)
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
