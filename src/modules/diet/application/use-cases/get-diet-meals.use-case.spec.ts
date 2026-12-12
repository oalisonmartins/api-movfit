import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { MealRepository } from "../../meal/domain/repositories/meal.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { GetDietMealsUseCase } from "./get-diet-meals.use-case"

const USER_ID = "user-1"
const DIET_ID = "diet-1"
const LANGUAGE = "pt"

const MEAL = {
  id: "meal-1",
  name: "Café da manhã",
  scheduledTimeInSeconds: 25200,
  foods: [{ foodId: "food-1", name: "Aveia em flocos", amountInGrams: 60, calories: 233 }],
  recipes: [],
  nutritionEntries: [],
}

const makeSut = async () => {
  const dietRepository = {
    findOne: jest.fn().mockResolvedValue({ id: DIET_ID, userId: USER_ID }),
  }
  const mealRepository = {
    findManyByDietId: jest.fn().mockResolvedValue([MEAL]),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetDietMealsUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: MealRepository, useValue: mealRepository },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getLanguage: () => LANGUAGE, getUnitSystem: () => "METRIC" },
      },
    ],
  }).compile()

  return { sut: module.get(GetDietMealsUseCase), dietRepository, mealRepository }
}

describe("GetDietMealsUseCase", () => {
  it("returns the meals of the diet in the request language and unit system", async () => {
    const { sut, mealRepository } = await makeSut()

    const result = await sut.execute({ dietId: DIET_ID })

    expect(mealRepository.findManyByDietId).toHaveBeenCalledWith({
      language: LANGUAGE,
      userId: USER_ID,
      dietId: DIET_ID,
    })
    expect(result).toEqual({ meals: [MEAL], unitSystem: "METRIC" })
  })

  it("throws when the diet does not exist or belongs to another user", async () => {
    const { sut, dietRepository, mealRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID })).rejects.toThrow(DietNotFoundError)
    expect(mealRepository.findManyByDietId).not.toHaveBeenCalled()
  })
})
