import { Test } from "@nestjs/testing"
import { FoodNotFoundError } from "src/modules/food/application/errors/food-not-found.error"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import type { DietPreference } from "../../../diet-preference/domain/entities/diet-preference.entity"
import { RecipeNotFoundError } from "../../../recipe/application/errors/recipe-not-found.error"
import { RecipeRepository } from "../../../recipe/domain/repositories/recipe.repository"
import { MealPlannerFoodRepository } from "../../domain/repositories/meal-planner-food.repository"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import { BEANS, CHICKEN_BREAST, EGG, LETTUCE, OLIVE_OIL, RICE } from "../fixtures/planner-test-foods.fixture-spec"
import type { PlanDietInput } from "../types/plan-diet.type"
import { MealPlannerService } from "./meal-planner.service"

const USER_ID = "user-1"
const LUNCH_AT = 12 * 3600
const DINNER_AT = 20 * 3600
const CATALOG: PlannerFood[] = [RICE, BEANS, CHICKEN_BREAST, OLIVE_OIL, LETTUCE, EGG]

const makeSut = async () => {
  const mealPlannerFoodRepository = {
    findManyByIds: jest
      .fn()
      .mockImplementation(async ({ foodIds }: { foodIds: string[] }) =>
        CATALOG.filter(food => foodIds.includes(food.id)),
      ),
    findSuggestionCandidates: jest.fn().mockResolvedValue(CATALOG.map(food => ({ food, timesUsed: 0 }))),
  }
  const recipeRepository = { findManyByIds: jest.fn().mockResolvedValue([]) }
  const macroTargetService = {
    getOrCalculate: jest.fn().mockResolvedValue({
      macroTarget: {
        id: "macro-target-1",
        calories: 2400,
        proteinsInGrams: 160,
        carbohydratesInGrams: 300,
        fatsInGrams: 60,
        fibersInGrams: 38,
      },
    }),
  }

  const module = await Test.createTestingModule({
    providers: [
      MealPlannerService,
      { provide: MealPlannerFoodRepository, useValue: mealPlannerFoodRepository },
      { provide: RecipeRepository, useValue: recipeRepository },
      { provide: MacroTargetService, useValue: macroTargetService },
    ],
  }).compile()

  return { sut: module.get(MealPlannerService), mealPlannerFoodRepository, recipeRepository }
}

const makeInput = (
  overrides: Partial<PlanDietInput> = {},
  dietPreference: Partial<DietPreference> = {},
): PlanDietInput => ({
  userId: USER_ID,
  profile: { goal: "GAIN_MUSCLE", language: "pt", unitSystem: "METRIC" } as PlanDietInput["profile"],
  dietPreference: { dietType: "STANDARD", allergies: [], restrictions: [], ...dietPreference } as DietPreference,
  workoutPreference: { availableDaysPerWeek: 4 } as PlanDietInput["workoutPreference"],
  meals: [
    {
      name: "Almoço",
      scheduledTimeInSeconds: LUNCH_AT,
      foods: ["rice", "beans", "chicken-breast", "olive-oil", "lettuce"].map(foodId => ({
        foodId,
        lockedGrams: null,
        currentGrams: null,
      })),
      recipes: [],
    },
    { name: "Jantar", scheduledTimeInSeconds: DINNER_AT, foods: [], recipes: [] },
  ],
  includeSuggestions: true,
  ...overrides,
})

describe("MealPlannerService", () => {
  it("plans every meal against its share of the daily target", async () => {
    const { sut } = await makeSut()

    const plan = await sut.planDiet(makeInput())
    const [lunch, dinner] = plan.meals

    expect(lunch.kind).toBe("LUNCH")
    expect(dinner.kind).toBe("DINNER")
    expect(lunch.target.calories + dinner.target.calories).toBeCloseTo(2400)
    expect(lunch.foods.every(food => food.grams > 0)).toBe(true)
    expect(lunch.fit.status).not.toBe("OFF_TARGET")
  })

  it("suggests foods for the meals that did not reach the target", async () => {
    const { sut } = await makeSut()

    const [, dinner] = (await sut.planDiet(makeInput())).meals

    expect(dinner.hints).toEqual(["EMPTY_MEAL"])
    expect(dinner.suggestions.length).toBeGreaterThan(0)
  })

  it("respects the diet type when suggesting and flags chosen foods that conflict with it", async () => {
    const { sut, mealPlannerFoodRepository } = await makeSut()

    const plan = await sut.planDiet(makeInput({}, { dietType: "VEGETARIAN" }))

    expect(mealPlannerFoodRepository.findSuggestionCandidates).toHaveBeenCalledWith(
      expect.objectContaining({ excludedTags: ["CONTAINS_FISH_OR_SEAFOOD", "CONTAINS_MEAT"] }),
    )
    expect(plan.meals[1].suggestions.map(suggestion => suggestion.food.id)).not.toContain("chicken-breast")
    expect(plan.meals[0].foods.find(food => food.food.id === "chicken-breast")?.conflictingTags).toEqual([
      "CONTAINS_MEAT",
    ])
  })

  it("does not look for suggestions when they were not requested", async () => {
    const { sut, mealPlannerFoodRepository } = await makeSut()

    const plan = await sut.planDiet(makeInput({ includeSuggestions: false }))

    expect(mealPlannerFoodRepository.findSuggestionCandidates).not.toHaveBeenCalled()
    expect(plan.meals[1].suggestions).toEqual([])
  })

  it("counts the recipes as a fixed part of the meal", async () => {
    const { sut } = await makeSut()

    const plan = await sut.planDiet(
      makeInput({
        meals: [
          {
            name: "Almoço",
            scheduledTimeInSeconds: LUNCH_AT,
            foods: [{ foodId: "rice", lockedGrams: null, currentGrams: null }],
            recipes: [{ ingredientFoods: [{ foodId: "chicken-breast", amountInGrams: 200 }] }],
          },
        ],
      }),
    )

    expect(plan.meals[0].recipesNutrients.proteinsInGrams).toBeCloseTo(64)
    expect(plan.meals[0].totals.proteinsInGrams).toBeGreaterThan(64)
  })

  it("throws when a food does not exist", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.planDiet(
        makeInput({
          meals: [
            {
              name: "Almoço",
              scheduledTimeInSeconds: LUNCH_AT,
              foods: [{ foodId: "missing", lockedGrams: null, currentGrams: null }],
              recipes: [],
            },
          ],
        }),
      ),
    ).rejects.toThrow(FoodNotFoundError)
  })

  it("throws when a referenced recipe does not belong to the user", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.planDiet(
        makeInput({
          meals: [{ name: "Almoço", scheduledTimeInSeconds: LUNCH_AT, foods: [], recipes: [{ recipeId: "recipe-1" }] }],
        }),
      ),
    ).rejects.toThrow(RecipeNotFoundError)
  })
})
