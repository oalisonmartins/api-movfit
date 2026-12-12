import { Test, type TestingModule } from "@nestjs/testing"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetDietMealsUseCase } from "../../application/use-cases/get-diet-meals.use-case"
import type { Meal } from "../../meal/domain/entities/meal.entity"
import { GetDietMealsController } from "./get-diet-meals.controller"

describe("GetDietMealsController", () => {
  let module: TestingModule
  let controller: GetDietMealsController
  let getDietMealsUseCase: jest.Mocked<Pick<GetDietMealsUseCase, "execute">>

  beforeEach(async () => {
    getDietMealsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetDietMealsController],
      providers: [{ provide: GetDietMealsUseCase, useValue: getDietMealsUseCase }],
    })
      .overrideInterceptor(ProfileContextInterceptor)
      .useValue({})
      .compile()

    controller = module.get(GetDietMealsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented meals in the user unit system", async () => {
    const meal: Meal = {
      id: "meal-1",
      name: "Almoço",
      scheduledTimeInSeconds: 43200,
      createdAt: new Date(),
      updatedAt: new Date(),
      nutritionEntries: [],
      recipes: [{ recipeId: "recipe-1", name: "Salada", createdAt: new Date(), updatedAt: new Date() }],
      foods: [
        {
          foodId: "food-1",
          name: "Arroz",
          amountInGrams: 100,
          calories: 130,
          proteinsInGrams: 2.5,
          carbohydratesInGrams: 28,
          fatsInGrams: 0.3,
          fibersInGrams: 0.4,
          addedSugarsInGrams: null,
          totalSugarsInGrams: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    }
    getDietMealsUseCase.execute.mockResolvedValueOnce({ meals: [meal], unitSystem: "IMPERIAL" })

    const result = await controller.handle({ dietId: "diet-1" })

    expect(getDietMealsUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1" })
    expect(result).toStrictEqual({
      unitSystem: "IMPERIAL",
      meals: [
        {
          id: "meal-1",
          name: "Almoço",
          scheduledTimeInSeconds: 43200,
          foods: [
            {
              foodId: "food-1",
              name: "Arroz",
              amount: expect.closeTo(3.53, 2),
              calories: 130,
              proteinsInGrams: 2.5,
              carbohydratesInGrams: 28,
              fatsInGrams: 0.3,
              fibersInGrams: 0.4,
              addedSugarsInGrams: null,
              totalSugarsInGrams: null,
            },
          ],
          recipes: [{ recipeId: "recipe-1", name: "Salada" }],
        },
      ],
    })
  })
})
