import { Test } from "@nestjs/testing"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { RecipeRepository } from "../../recipe/domain/repositories/recipe.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { MealTimeConflictError } from "../errors/meal-time-conflict.error"
import { DietMealsService } from "../services/diet-meals.service"
import type { CreateDietMealInput } from "../types/create-diet.type"
import { UpdateDietUseCase } from "./update-diet.use-case"

const USER_ID = "user-1"
const DIET_ID = "diet-1"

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

const makeMeal = (overrides: Partial<CreateDietMealInput> = {}): CreateDietMealInput => ({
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
    findOne: jest.fn().mockImplementation(async (_language: string, foodId: string) => ({ ...FOOD, id: foodId })),
  }
  const recipeRepository = { findManyByIds: jest.fn().mockResolvedValue([]) }
  const profileRepository = {
    findOne: jest.fn().mockResolvedValue({ goal: "GAIN_MUSCLE", language: "pt", unitSystem: "METRIC" }),
  }

  const module = await Test.createTestingModule({
    providers: [
      UpdateDietUseCase,
      DietMealsService,
      { provide: DietRepository, useValue: dietRepository },
      { provide: FoodRepository, useValue: foodRepository },
      { provide: RecipeRepository, useValue: recipeRepository },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(UpdateDietUseCase), dietRepository, profileRepository }
}

describe("UpdateDietUseCase", () => {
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
    // 200g em cada uma das duas refeições: 200 kcal + 200 kcal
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

  it("throws when the account is incomplete", async () => {
    const { sut, profileRepository } = await makeSut()
    profileRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID, meals: [makeMeal()] })).rejects.toThrow(IncompleteAccountError)
  })
})
