import { Test } from "@nestjs/testing"
import { DietNotFoundError } from "src/modules/diet/application/errors/diet-not-found.error"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { NutritionEntryRepository } from "../../domain/repositories/nutrition-entry.repository"
import { DietMealNotFoundError } from "../errors/diet-meal-not-found.error"
import type { AddNutritionEntryInput } from "../types/add-nutrition-entry.type"
import { AddNutritionEntryUseCase } from "./add-nutrition-entry.use-case"

const USER_ID = "user-1"
const TIMEZONE = "America/Sao_Paulo"
const CONSUMED_AT = new Date("2026-01-17T01:30:00.000Z") // 16/01 22:30 em São Paulo

const makeMeal = (overrides: Partial<{ id: string; dietId: string }> = {}) => ({
  id: "meal-1",
  dietId: "diet-1",
  userId: USER_ID,
  name: "Jantar",
  scheduledTimeInSeconds: 20 * 3600,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const makeInput = (overrides: Partial<AddNutritionEntryInput> = {}): AddNutritionEntryInput => ({
  consumedAt: CONSUMED_AT,
  amountConsumed: 200,
  foodId: "food-1",
  ...overrides,
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const mealRepository = { findById: jest.fn(), findOne: jest.fn() }
  const dietRepository = { findOne: jest.fn() }
  const foodRepository = {
    findOne: jest.fn().mockResolvedValue({
      id: "food-1",
      caloriesPer100g: 130,
      carbohydratesPer100g: 28,
      proteinsPer100g: 2.7,
      fatsPer100g: 0.3,
      fibersPer100g: null,
      addedSugarsPer100g: null,
      totalSugarsPer100g: null,
    }),
  }
  const nutritionEntryRepository = {
    create: jest.fn().mockResolvedValue({
      id: "nutrition-entry-1",
      consumedAt: CONSUMED_AT,
      calories: 260,
      carbohydratesInGrams: 56,
      proteinsInGrams: 5.4,
      fatsInGrams: 0.6,
      fibersInGrams: null,
      addedSugarsInGrams: null,
      totalSugarsInGrams: null,
      food: { name: "Arroz", barcode: null, coverImageUrl: null, macros: {} },
    }),
  }

  const module = await Test.createTestingModule({
    providers: [
      AddNutritionEntryUseCase,
      { provide: MealRepository, useValue: mealRepository },
      { provide: DietRepository, useValue: dietRepository },
      { provide: FoodRepository, useValue: foodRepository },
      { provide: NutritionEntryRepository, useValue: nutritionEntryRepository },
      {
        provide: RequestContextService,
        useValue: {
          getUserId: () => USER_ID,
          getTimezone: () => TIMEZONE,
          getLanguage: () => "pt",
          getUnitSystem: () => unitSystem,
        },
      },
    ],
  }).compile()

  return {
    sut: module.get(AddNutritionEntryUseCase),
    mealRepository,
    dietRepository,
    foodRepository,
    nutritionEntryRepository,
  }
}

describe("AddNutritionEntryUseCase", () => {
  it("logs the entry on the user's local day and resolves the meal by the local consumption time", async () => {
    const { sut, mealRepository, nutritionEntryRepository } = await makeSut()
    mealRepository.findOne.mockResolvedValue(makeMeal())

    await sut.execute(makeInput())

    expect(mealRepository.findOne).toHaveBeenCalledWith({
      userId: USER_ID,
      dietId: undefined,
      scheduledTimeInSeconds: 22 * 3600 + 30 * 60,
    })
    expect(nutritionEntryRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        logDate: new Date("2026-01-16T00:00:00.000Z"),
        mealId: "meal-1",
        dietId: "diet-1",
      }),
    )
  })

  it("uses the informed meal only when it belongs to the user", async () => {
    const { sut, mealRepository, nutritionEntryRepository } = await makeSut()
    mealRepository.findById.mockResolvedValue(null)

    await expect(sut.execute(makeInput({ mealId: "meal-of-another-user" }))).rejects.toBeInstanceOf(
      DietMealNotFoundError,
    )

    expect(mealRepository.findById).toHaveBeenCalledWith({ userId: USER_ID, mealId: "meal-of-another-user" })
    expect(nutritionEntryRepository.create).not.toHaveBeenCalled()
  })

  it("rejects an informed diet that does not match the informed meal", async () => {
    const { sut, mealRepository, nutritionEntryRepository } = await makeSut()
    mealRepository.findById.mockResolvedValue(makeMeal())

    await expect(sut.execute(makeInput({ mealId: "meal-1", dietId: "diet-2" }))).rejects.toBeInstanceOf(
      DietNotFoundError,
    )

    expect(nutritionEntryRepository.create).not.toHaveBeenCalled()
  })

  it("rejects an informed diet that does not belong to the user", async () => {
    const { sut, dietRepository, mealRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValue(null)

    await expect(sut.execute(makeInput({ dietId: "diet-of-another-user" }))).rejects.toBeInstanceOf(DietNotFoundError)

    expect(dietRepository.findOne).toHaveBeenCalledWith(USER_ID, { id: "diet-of-another-user" })
    expect(mealRepository.findOne).not.toHaveBeenCalled()
  })

  it("resolves the meal by time inside the informed diet", async () => {
    const { sut, dietRepository, mealRepository, nutritionEntryRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValue({ id: "diet-2" })
    mealRepository.findOne.mockResolvedValue(makeMeal({ id: "meal-2", dietId: "diet-2" }))

    await sut.execute(makeInput({ dietId: "diet-2" }))

    expect(mealRepository.findOne).toHaveBeenCalledWith(expect.objectContaining({ dietId: "diet-2" }))
    expect(nutritionEntryRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ mealId: "meal-2", dietId: "diet-2" }),
    )
  })

  it("converts an amount informed in ounces to grams before calculating the macros", async () => {
    const { sut, mealRepository, nutritionEntryRepository } = await makeSut("IMPERIAL")
    mealRepository.findOne.mockResolvedValue(makeMeal())

    await sut.execute(makeInput({ amountConsumed: 4 }))

    const [createInput] = nutritionEntryRepository.create.mock.calls[0]
    expect(createInput.amountConsumedInGrams).toBeCloseTo(113.398, 3)
    expect(createInput.calories).toBeCloseTo(147.418, 3)
    expect(createInput.proteinsInGrams).toBeCloseTo(3.0617, 4)
  })

  it("stores 0 for a nutrient informed as 0 g and null for an unknown one", async () => {
    const { sut, mealRepository, foodRepository, nutritionEntryRepository } = await makeSut()
    mealRepository.findOne.mockResolvedValue(makeMeal())
    foodRepository.findOne.mockResolvedValue({
      id: "food-1",
      caloriesPer100g: 130,
      carbohydratesPer100g: 0,
      proteinsPer100g: 0,
      fatsPer100g: 0,
      fibersPer100g: 0,
      addedSugarsPer100g: 0,
      totalSugarsPer100g: null,
    })

    await sut.execute(makeInput())

    expect(nutritionEntryRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ fibersInGrams: 0, addedSugarsInGrams: 0, totalSugarsInGrams: null }),
    )
  })
})
