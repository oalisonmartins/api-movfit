import { ActiveDietNotFoundError } from "../../errors/active-diet-not-found.error"
import { GetActiveDietUseCase } from "../get-active-diet.use-case"

describe("GetActiveDietUseCase", () => {
  const requestContext = {
    getUserId: jest.fn().mockReturnValue("user-1"),
    getLanguage: jest.fn().mockReturnValue("pt"),
  }

  it("returns the active diet with meals and foods named in the user language", async () => {
    const dietRepository = {
      findActiveWithMeals: jest.fn().mockResolvedValue({
        id: "diet-1",
        name: null,
        goal: "LOSE_FAT",
        isActive: true,
        totalCalories: 2000,
        totalProteinsInGrams: 150,
        totalCarbohydratesInGrams: 200,
        totalFatsInGrams: 60,
        totalFibersInGrams: 30,
        totalAddedSugarsInGrams: 10,
        totalSugarsInGrams: 40,
        meals: [
          {
            id: "meal-1",
            name: "Café da manhã",
            scheduledTimeInSeconds: 25200,
            foods: [
              {
                foodId: "food-1",
                foodName: { pt: ["Aveia em flocos"], en: "Oat flakes" },
                amountInGrams: 60,
                calories: 233,
                proteinsInGrams: 10,
                carbohydratesInGrams: 40,
                fatsInGrams: 4,
              },
            ],
          },
        ],
      }),
    }
    const useCase = new GetActiveDietUseCase(dietRepository as any, requestContext as any)

    const result = await useCase.execute()

    expect(dietRepository.findActiveWithMeals).toHaveBeenCalledWith("user-1")
    expect(result.diet.id).toBe("diet-1")
    expect(result.diet.macros.totalCalories).toBe(2000)
    expect(result.diet.meals).toEqual([
      {
        id: "meal-1",
        name: "Café da manhã",
        scheduledTimeInSeconds: 25200,
        foods: [
          {
            foodId: "food-1",
            name: "Aveia em flocos",
            amountInGrams: 60,
            calories: 233,
            proteinsInGrams: 10,
            carbohydratesInGrams: 40,
            fatsInGrams: 4,
          },
        ],
      },
    ])
  })

  it("throws ActiveDietNotFoundError when the user has no active diet", async () => {
    const dietRepository = { findActiveWithMeals: jest.fn().mockResolvedValue(null) }
    const useCase = new GetActiveDietUseCase(dietRepository as any, requestContext as any)

    await expect(useCase.execute()).rejects.toBeInstanceOf(ActiveDietNotFoundError)
  })
})
