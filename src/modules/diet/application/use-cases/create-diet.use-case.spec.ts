import { Test } from "@nestjs/testing"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { RecipeIngredientFoodsService } from "src/modules/diet/recipe/application/services/recipe-ingredient-foods.service"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietPreferenceRepository } from "../../diet-preference/domain/repositories/diet-preference.repository"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { MealPlannerService } from "../../meal-planner/application/services/meal-planner.service"
import { MealPlannerFoodRepository } from "../../meal-planner/domain/repositories/meal-planner-food.repository"
import { RecipeNotFoundError } from "../../recipe/application/errors/recipe-not-found.error"
import { RecipeRepository } from "../../recipe/domain/repositories/recipe.repository"
import { DuplicatedFoodIntoRecipeError } from "../errors/duplicated-food-into-recipe.error"
import { DuplicatedRecipeIntoMealError } from "../errors/duplicated-recipe-into-meal.error"
import { EmptyMealError } from "../errors/empty-meal.error"
import { InvalidMealRecipeError } from "../errors/invalid-meal-recipe.error"
import { DietMealsService } from "../services/diet-meals.service"
import type { DietMealDraftInput } from "../types/create-diet.type"
import { CreateDietUseCase } from "./create-diet.use-case"

const USER_ID = "user-1"
const MACRO_TARGET_ID = "macro-target-1"

/** 100g deste alimento = 100 kcal, 10g de proteína, 20g de carboidrato, 5g de gordura e 2g de fibra. */
const FOOD = {
  id: "food-1",
  name: "Arroz",
  caloriesPer100g: 100,
  proteinsPer100g: 10,
  carbohydratesPer100g: 20,
  fatsPer100g: 5,
  fibersPer100g: 2,
  addedSugarsPer100g: null,
  totalSugarsPer100g: null,
}

const EXISTING_RECIPE = {
  id: "recipe-1",
  userId: USER_ID,
  name: "Panqueca proteica",
  description: null,
  coverImageUrl: null,
  category: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ingredientFoods: [
    {
      foodId: "food-2",
      name: "Aveia",
      amountInGrams: 50,
      calories: 200,
      proteinsInGrams: 15,
      carbohydratesInGrams: 10,
      fatsInGrams: 4,
      fibersInGrams: 1,
      totalSugarsInGrams: null,
      addedSugarsInGrams: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
}

const makeMeal = (overrides: Partial<DietMealDraftInput> = {}): DietMealDraftInput => ({
  name: "Almoço",
  scheduledTimeInSeconds: 43200,
  foods: [{ foodId: FOOD.id, amount: 200 }],
  ...overrides,
})

const makeSut = async () => {
  const dietRepository = {
    create: jest.fn().mockImplementation(async () => ({ id: "diet-1", meals: [] })),
  }
  const foodRepository = {
    findManyByIds: jest
      .fn()
      .mockImplementation(async (_language: string, foodIds: string[]) =>
        foodIds.map(foodId => ({ ...FOOD, id: foodId })),
      ),
  }
  const recipeRepository = {
    findManyByIds: jest.fn().mockResolvedValue([EXISTING_RECIPE]),
  }
  const profileRepository = {
    findOne: jest.fn().mockResolvedValue({ goal: "GAIN_MUSCLE", language: "pt", unitSystem: "METRIC" }),
  }
  const dietPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue({ mealsPerDay: 4, dietType: "STANDARD", allergies: [], restrictions: [] }),
  }
  const workoutPreferenceRepository = { findOne: jest.fn().mockResolvedValue({ availableDaysPerWeek: 3 }) }
  const macroTarget = {
    getOrCalculate: jest.fn().mockResolvedValue({
      macroTarget: {
        id: MACRO_TARGET_ID,
        calories: 2000,
        proteinsInGrams: 150,
        carbohydratesInGrams: 200,
        fatsInGrams: 60,
        fibersInGrams: 30,
      },
    }),
  }
  const mealPlannerFoodRepository = {
    findManyByIds: jest.fn().mockImplementation(async ({ foodIds }: { foodIds: string[] }) =>
      foodIds.map(foodId => ({
        ...FOOD,
        id: foodId,
        source: "TACO",
        category: "CEREALS_AND_GRAINS",
        tags: [],
        nutriScore: null,
        portions: [],
      })),
    ),
    findSuggestionCandidates: jest.fn().mockResolvedValue([]),
  }

  const module = await Test.createTestingModule({
    providers: [
      CreateDietUseCase,
      DietMealsService,
      RecipeIngredientFoodsService,
      { provide: DietRepository, useValue: dietRepository },
      { provide: FoodRepository, useValue: foodRepository },
      { provide: RecipeRepository, useValue: recipeRepository },
      { provide: ImageStorage, useValue: { extractKeyFromPublicUrl: jest.fn().mockReturnValue(null) } },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: DietPreferenceRepository, useValue: dietPreferenceRepository },
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: MacroTargetService, useValue: macroTarget },
      MealPlannerService,
      { provide: MealPlannerFoodRepository, useValue: mealPlannerFoodRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return {
    sut: module.get(CreateDietUseCase),
    dietRepository,
    foodRepository,
    recipeRepository,
    profileRepository,
    mealPlannerFoodRepository,
  }
}

describe("CreateDietUseCase", () => {
  it("creates the new recipes sent inline and links them to the meal", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      meals: [
        makeMeal({
          recipes: [
            {
              name: "Panqueca proteica",
              description: "Café da manhã",
              ingredientFoods: [{ foodId: "food-3", amount: 100 }],
            },
          ],
        }),
      ],
    })

    const [{ meals }] = dietRepository.create.mock.calls[0]

    expect(meals[0].existingRecipeIds).toEqual([])
    expect(meals[0].newRecipes).toEqual([
      {
        name: "Panqueca proteica",
        description: "Café da manhã",
        coverImageUrl: null,
        category: null,
        ingredientFoods: [
          {
            foodId: "food-3",
            amountInGrams: 100,
            calories: 100,
            proteinsInGrams: 10,
            carbohydratesInGrams: 20,
            fatsInGrams: 5,
            fibersInGrams: 2,
            addedSugarsInGrams: null,
            totalSugarsInGrams: null,
          },
        ],
      },
    ])
  })

  it("adds the ingredients of the inline recipe to the meal and diet totals", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      meals: [
        makeMeal({
          recipes: [{ name: "Panqueca proteica", ingredientFoods: [{ foodId: "food-3", amount: 100 }] }],
        }),
      ],
    })

    const [input] = dietRepository.create.mock.calls[0]

    // 200g do alimento da refeição (200 kcal) + 100g do ingrediente da receita (100 kcal)
    expect(input.totalCalories).toBe(300)
    expect(input.totalProteinsInGrams).toBe(30)
    expect(input.totalCarbohydratesInGrams).toBe(60)
    expect(input.totalFatsInGrams).toBe(15)
    expect(input.totalFibersInGrams).toBe(6)
  })

  it("links an existing recipe and adds its stored ingredients to the totals", async () => {
    const { sut, dietRepository, recipeRepository } = await makeSut()

    await sut.execute({
      meals: [makeMeal({ recipes: [{ recipeId: EXISTING_RECIPE.id }] })],
    })

    expect(recipeRepository.findManyByIds).toHaveBeenCalledWith({
      language: "pt",
      userId: USER_ID,
      recipeIds: [EXISTING_RECIPE.id],
    })

    const [input] = dietRepository.create.mock.calls[0]

    expect(input.meals[0].existingRecipeIds).toEqual([EXISTING_RECIPE.id])
    expect(input.meals[0].newRecipes).toEqual([])
    // 200 kcal da refeição + 200 kcal da receita existente
    expect(input.totalCalories).toBe(400)
    expect(input.totalProteinsInGrams).toBe(35)
  })

  it("accepts a meal composed only of recipes", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      meals: [makeMeal({ foods: [], recipes: [{ recipeId: EXISTING_RECIPE.id }] })],
    })

    const [input] = dietRepository.create.mock.calls[0]

    expect(input.meals[0].foods).toEqual([])
    expect(input.totalCalories).toBe(200)
  })

  it("throws when the meal has neither foods nor recipes", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute({ meals: [makeMeal({ foods: [], recipes: [] })] })).rejects.toThrow(EmptyMealError)
  })

  it("throws when a recipe mixes an existing reference with new recipe data", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({
        meals: [
          makeMeal({
            recipes: [
              {
                recipeId: EXISTING_RECIPE.id,
                name: "Panqueca proteica",
                ingredientFoods: [{ foodId: "food-3", amount: 100 }],
              },
            ],
          }),
        ],
      }),
    ).rejects.toThrow(InvalidMealRecipeError)
  })

  it("throws when a new recipe has no ingredients", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({ meals: [makeMeal({ recipes: [{ name: "Panqueca proteica", ingredientFoods: [] }] })] }),
    ).rejects.toThrow(InvalidMealRecipeError)
  })

  it("throws when the same recipe is sent twice into the same meal", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({
        meals: [makeMeal({ recipes: [{ recipeId: EXISTING_RECIPE.id }, { recipeId: EXISTING_RECIPE.id }] })],
      }),
    ).rejects.toThrow(DuplicatedRecipeIntoMealError)
  })

  it("throws when an ingredient is duplicated inside the same recipe", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({
        meals: [
          makeMeal({
            recipes: [
              {
                name: "Panqueca proteica",
                ingredientFoods: [
                  { foodId: "food-3", amount: 100 },
                  { foodId: "food-3", amount: 50 },
                ],
              },
            ],
          }),
        ],
      }),
    ).rejects.toThrow(DuplicatedFoodIntoRecipeError)
  })

  it("throws when a referenced recipe does not belong to the user", async () => {
    const { sut, recipeRepository } = await makeSut()
    recipeRepository.findManyByIds.mockResolvedValueOnce([])

    await expect(
      sut.execute({ meals: [makeMeal({ recipes: [{ recipeId: "recipe-from-someone-else" }] })] }),
    ).rejects.toThrow(RecipeNotFoundError)
  })

  it("throws when the account is incomplete", async () => {
    const { sut, profileRepository } = await makeSut()
    profileRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ meals: [makeMeal()] })).rejects.toThrow(IncompleteAccountError)
  })

  it("does not call the planner when every amount was informed", async () => {
    const { sut, mealPlannerFoodRepository } = await makeSut()

    await sut.execute({ meals: [makeMeal()] })

    expect(mealPlannerFoodRepository.findManyByIds).not.toHaveBeenCalled()
  })

  it("calculates the amounts the user did not inform from the macro target", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      meals: [
        makeMeal({ foods: [{ foodId: FOOD.id }, { foodId: "food-2", amount: 50 }] }),
        makeMeal({ name: "Jantar", scheduledTimeInSeconds: 72000, foods: [{ foodId: "food-3" }] }),
      ],
    })

    const [createInput] = dietRepository.create.mock.calls[0]
    const [lunchFood, lockedFood] = createInput.meals[0].foods

    expect(lunchFood.amountInGrams).toBeGreaterThan(0)
    expect(lockedFood.amountInGrams).toBe(50)
    expect(createInput.meals[1].foods[0].amountInGrams).toBeGreaterThan(0)
  })

  it("converts food amounts informed in ounces to grams, calculating the macros over the grams", async () => {
    const { sut, dietRepository, profileRepository } = await makeSut()
    profileRepository.findOne.mockResolvedValue({ goal: "GAIN_MUSCLE", language: "pt", unitSystem: "IMPERIAL" })

    await sut.execute({ meals: [makeMeal({ foods: [{ foodId: FOOD.id, amount: 4 }] })] })

    const [createInput] = dietRepository.create.mock.calls[0]
    const [mealFood] = createInput.meals[0].foods
    expect(mealFood.amountInGrams).toBeCloseTo(113.398, 3)
    expect(mealFood.calories).toBeCloseTo(113.398, 3)
    expect(mealFood.proteinsInGrams).toBeCloseTo(11.3398, 4)
  })
})
