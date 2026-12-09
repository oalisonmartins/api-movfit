import { Logger } from "@nestjs/common"
import type { DietPreference } from "src/modules/diet/diet-preference/domain/entities/diet-preference.entity"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import type { DietRepository } from "../../domain/repositories/diet.repository"
import type { MealRepository } from "../../meal/domain/repositories/meal.repository"
import type { MealPlannerService } from "../../meal-planner/application/services/meal-planner.service"
import type { DietMealsService } from "./diet-meals.service"
import { RecalculateDietPortionsService } from "./recalculate-diet-portions.service"

const portion = (foodId: string, amountInGrams: number) => ({
  foodId,
  amountInGrams,
  calories: amountInGrams,
  proteinsInGrams: 1,
  carbohydratesInGrams: 1,
  fatsInGrams: 1,
  fibersInGrams: 0,
  totalSugarsInGrams: 0,
  addedSugarsInGrams: 0,
})

const mealTotals = {
  totalCalories: 300,
  totalProteinsInGrams: 2,
  totalCarbohydratesInGrams: 2,
  totalFatsInGrams: 2,
  totalFibersInGrams: 0,
  totalAddedSugarsInGrams: 0,
  totalSugarsInGrams: 0,
}

describe("RecalculateDietPortionsService", () => {
  const dietRepository = { findMany: jest.fn(), updatePortions: jest.fn() }
  const mealRepository = { findManyByDietId: jest.fn() }
  const mealPlanner = { completeMealAmounts: jest.fn() }
  const dietMeals = { build: jest.fn() }

  const sut = new RecalculateDietPortionsService(
    dietRepository as unknown as DietRepository,
    mealRepository as unknown as MealRepository,
    mealPlanner as unknown as MealPlannerService,
    dietMeals as unknown as DietMealsService,
  )

  const input = {
    userId: "user-1",
    profile: { language: "pt", unitSystem: "METRIC" } as Profile,
    dietPreference: { id: "dp-1" } as DietPreference,
    workoutPreference: { id: "wp-1" } as WorkoutPreference,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("re-plans every food amount, keeping recipes fixed, and updates only the portions", async () => {
    dietRepository.findMany.mockResolvedValue([{ id: "diet-1" }])
    mealRepository.findManyByDietId.mockResolvedValue([
      {
        name: "Almoço",
        scheduledTimeInSeconds: 43200,
        foods: [{ foodId: "rice", amountInGrams: 150 }],
        recipes: [{ recipeId: "recipe-1" }],
      },
    ])
    mealPlanner.completeMealAmounts.mockImplementation(({ meals }: { meals: { foods: unknown[] }[] }) =>
      Promise.resolve(meals.map(meal => ({ ...meal, foods: [{ foodId: "rice", amount: 180 }] }))),
    )
    dietMeals.build.mockResolvedValue([
      { name: "Almoço", scheduledTimeInSeconds: 43200, foods: [portion("rice", 180)], ...mealTotals },
    ])

    await sut.recalculateForUser(input)

    expect(mealPlanner.completeMealAmounts).toHaveBeenCalledWith(
      expect.objectContaining({
        meals: [
          {
            name: "Almoço",
            scheduledTimeInSeconds: 43200,
            foods: [{ foodId: "rice" }],
            recipes: [{ recipeId: "recipe-1" }],
          },
        ],
      }),
    )
    expect(dietRepository.updatePortions).toHaveBeenCalledWith("user-1", "diet-1", {
      meals: [{ name: "Almoço", foods: [portion("rice", 180)] }],
      ...mealTotals,
    })
  })

  it("skips diets without foods to plan", async () => {
    dietRepository.findMany.mockResolvedValue([{ id: "diet-1" }])
    mealRepository.findManyByDietId.mockResolvedValue([
      { name: "Lanche", scheduledTimeInSeconds: 57600, foods: [], recipes: [{ recipeId: "recipe-1" }] },
    ])

    await sut.recalculateForUser(input)

    expect(mealPlanner.completeMealAmounts).not.toHaveBeenCalled()
    expect(dietRepository.updatePortions).not.toHaveBeenCalled()
  })

  it("keeps recalculating the other diets when one of them fails", async () => {
    dietRepository.findMany.mockResolvedValue([{ id: "diet-1" }, { id: "diet-2" }])
    mealRepository.findManyByDietId.mockResolvedValue([
      { name: "Almoço", scheduledTimeInSeconds: 43200, foods: [{ foodId: "rice", amountInGrams: 150 }], recipes: [] },
    ])
    mealPlanner.completeMealAmounts
      .mockRejectedValueOnce(new Error("planner failure"))
      .mockImplementation(({ meals }: { meals: { foods: unknown[] }[] }) => Promise.resolve(meals))
    dietMeals.build.mockResolvedValue([
      { name: "Almoço", scheduledTimeInSeconds: 43200, foods: [portion("rice", 180)], ...mealTotals },
    ])
    jest.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined)

    await expect(sut.recalculateForUser(input)).resolves.toBeUndefined()

    expect(dietRepository.updatePortions).toHaveBeenCalledTimes(1)
    expect(dietRepository.updatePortions).toHaveBeenCalledWith("user-1", "diet-2", expect.any(Object))
  })
})
