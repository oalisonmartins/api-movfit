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
import { RecipeRepository } from "../../recipe/domain/repositories/recipe.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { MealTimeConflictError } from "../errors/meal-time-conflict.error"
import { DietMealsService } from "../services/diet-meals.service"
import type { DietMealDraftInput } from "../types/create-diet.type"
import { UpdateDietUseCase } from "./update-diet.use-case"

const USER_ID = "user-1"
const DIET_ID = "diet-1"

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

const makeMeal = (overrides: Partial<DietMealDraftInput> = {}): DietMealDraftInput => ({
  name: "Almoço",
  scheduledTimeInSeconds: 43200,
  foods: [{ foodId: FOOD.id, amount: 200 }],
  ...overrides,
})

const makeSut = async () => {
  const dietRepository = {
    findOne: jest.fn().mockResolvedValue({ id: DIET_ID, userId: USER_ID }),
    update: jest.fn().mockImplementation(async () => ({ id: DIET_ID })),
  }
  const foodRepository = {
    findManyByIds: jest
      .fn()
      .mockImplementation(async (_language: string, foodIds: string[]) =>
        foodIds.map(foodId => ({ ...FOOD, id: foodId })),
      ),
  }
  const recipeRepository = { findManyByIds: jest.fn().mockResolvedValue([]) }
  const profileRepository = {
    findOne: jest.fn().mockResolvedValue({ goal: "GAIN_MUSCLE", language: "pt", unitSystem: "METRIC" }),
  }

  const dietPreferenceRepository = { findOne: jest.fn().mockResolvedValue(null) }

  const module = await Test.createTestingModule({
    providers: [
      UpdateDietUseCase,
      DietMealsService,
      RecipeIngredientFoodsService,
      { provide: DietRepository, useValue: dietRepository },
      { provide: FoodRepository, useValue: foodRepository },
      { provide: RecipeRepository, useValue: recipeRepository },
      { provide: ImageStorage, useValue: { extractKeyFromPublicUrl: jest.fn().mockReturnValue(null) } },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: DietPreferenceRepository, useValue: dietPreferenceRepository },
      { provide: WorkoutPreferenceRepository, useValue: { findOne: jest.fn().mockResolvedValue(null) } },
      { provide: MacroTargetService, useValue: { getOrCalculate: jest.fn() } },
      {
        provide: MealPlannerFoodRepository,
        useValue: { findManyByIds: jest.fn(), findSuggestionCandidates: jest.fn() },
      },
      MealPlannerService,
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(UpdateDietUseCase), dietRepository, profileRepository }
}

describe("UpdateDietUseCase", () => {
  it("still updates without diet and workout preferences when every amount was informed", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({ dietId: DIET_ID, meals: [makeMeal()] })

    expect(dietRepository.update).toHaveBeenCalledWith(
      USER_ID,
      DIET_ID,
      expect.objectContaining({ totalCalories: expect.any(Number) }),
    )
  })

  it("requires the preferences to calculate missing amounts", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute({ dietId: DIET_ID, meals: [makeMeal({ foods: [{ foodId: FOOD.id }] })] })).rejects.toThrow(
      IncompleteAccountError,
    )
  })

  it("replaces the meals and recalculates the diet totals", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      dietId: DIET_ID,
      name: "Cutting",
      meals: [makeMeal(), makeMeal({ name: "Jantar", scheduledTimeInSeconds: 72000 })],
    })

    const [userId, dietId, input] = dietRepository.update.mock.calls[0]

    expect(userId).toBe(USER_ID)
    expect(dietId).toBe(DIET_ID)
    expect(input.name).toBe("Cutting")
    expect(input.meals).toHaveLength(2)
    expect(input.totalCalories).toBe(400)
    expect(input.totalProteinsInGrams).toBe(40)
  })

  it("sorts the meals by schedule time before persisting them", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({
      dietId: DIET_ID,
      meals: [makeMeal({ name: "Jantar", scheduledTimeInSeconds: 72000 }), makeMeal()],
    })

    const [, , input] = dietRepository.update.mock.calls[0]

    expect(input.meals.map((meal: { name: string }) => meal.name)).toEqual(["Almoço", "Jantar"])
  })

  it("throws when the diet does not exist or belongs to another user", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID, meals: [makeMeal()] })).rejects.toThrow(DietNotFoundError)
    expect(dietRepository.update).not.toHaveBeenCalled()
  })

  it("keeps rejecting two meals at the same time", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute({ dietId: DIET_ID, meals: [makeMeal(), makeMeal({ name: "Jantar" })] })).rejects.toThrow(
      MealTimeConflictError,
    )
  })

  it("renames the diet without touching the meals when no meals are given", async () => {
    const { sut, dietRepository, profileRepository } = await makeSut()

    await sut.execute({ dietId: DIET_ID, name: "Cutting" })

    expect(dietRepository.update).toHaveBeenCalledWith(USER_ID, DIET_ID, { name: "Cutting" })
    expect(profileRepository.findOne).not.toHaveBeenCalled()
  })

  it("throws when the account is incomplete", async () => {
    const { sut, profileRepository } = await makeSut()
    profileRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID, meals: [makeMeal()] })).rejects.toThrow(IncompleteAccountError)
  })
})
