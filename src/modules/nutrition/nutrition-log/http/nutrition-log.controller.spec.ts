import { GetNutritionProgressUseCase } from "src/modules/nutrition/application/use-cases/get-nutrition-progress.use-case"
import { NutritionLogController } from "./nutrition-log.controller"

describe("NutritionLogController", () => {
  it("presents the progress of the day against the resolved calories target", async () => {
    const getNutritionProgressUseCase = {
      execute: jest.fn().mockResolvedValue({
        nutritionLog: {
          totalCalories: 1000,
          totalProteinsInGrams: 75,
          totalCarbohydratesInGrams: 100,
          totalFatsInGrams: 30,
          totalFibersInGrams: 14,
          totalAddedSugarsInGrams: 10,
          totalSugarsInGrams: 20,
        },
        macroTarget: {
          calories: 2200,
          proteinsInGrams: 150,
          carbohydratesInGrams: 200,
          fatsInGrams: 60,
          fibersInGrams: 28,
          addedSugarsInGrams: 50,
          totalSugarsInGrams: 90,
        },
        dayType: "TRAINING",
      }),
    }
    const sut = new NutritionLogController(getNutritionProgressUseCase as unknown as GetNutritionProgressUseCase)

    const output = await sut.getNutritionProgress({ date: new Date("2026-11-23T00:00:00.000Z") })

    expect(output.dayType).toBe("TRAINING")
    expect(output.nutritionProgress.find(item => item.key === "calories")?.target).toBe(2200)
  })
})
