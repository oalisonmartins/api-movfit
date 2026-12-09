import { type ArgumentMetadata, BadRequestException, ValidationPipe } from "@nestjs/common"
import type { PlanDietPortionsOutput } from "../application/types/plan-diet-portions.type"
import type { PlanDietPortionsUseCase } from "../application/use-cases/plan-diet-portions.use-case"
import { evaluateDayStatus } from "../application/utils/evaluate-day-status.util"
import { evaluateMealStatus } from "../application/utils/evaluate-meal-status.util"
import { CHICKEN_BREAST, LUNCH_TARGET } from "../application/utils/planner-test-foods.fixture-spec"
import { PlanDietPortionsRequestDto } from "./dtos/plan-diet-portions.dto"
import { MealPlannerController } from "./meal-planner.controller"

const FOOD_ID = "7d1c3f6e-2b7a-4c1e-9a0b-3f8e2d6c5b4a"
const ZERO = { calories: 0, proteinsInGrams: 0, carbohydratesInGrams: 0, fatsInGrams: 0, fibersInGrams: 0 }

const validationPipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
const bodyMetadata: ArgumentMetadata = { type: "body", metatype: PlanDietPortionsRequestDto }

const PLAN: PlanDietPortionsOutput = {
  unitSystem: "IMPERIAL",
  dailyTarget: { ...LUNCH_TARGET, calories: 2000.4 },
  totals: LUNCH_TARGET,
  fit: { status: "ON_TARGET", deviation: { ...ZERO, calories: 0.01234 } },
  status: evaluateDayStatus({ dailyTarget: { ...LUNCH_TARGET, calories: 2000.4 }, totals: LUNCH_TARGET }),
  meals: [
    {
      name: "Lunch",
      scheduledTimeInSeconds: 43200,
      kind: "LUNCH",
      target: LUNCH_TARGET,
      totals: LUNCH_TARGET,
      fit: { status: "ON_TARGET", deviation: ZERO },
      hints: [],
      status: evaluateMealStatus({
        target: LUNCH_TARGET,
        totals: LUNCH_TARGET,
        fit: { status: "ON_TARGET", deviation: ZERO },
        hints: [],
      }),
      recipesNutrients: ZERO,
      foods: [
        {
          food: CHICKEN_BREAST,
          grams: 150,
          isLocked: false,
          householdMeasure: { unit: "FILLET", quantity: 1.5, gramsPerUnit: 100 },
          nutrients: {
            calories: 238.5,
            proteinsInGrams: 48,
            carbohydratesInGrams: 0,
            fatsInGrams: 3.75,
            fibersInGrams: 0,
          },
          conflictingTags: [],
        },
      ],
      suggestions: [],
    },
  ],
  unrecognizedLabels: ["Corante amarelo"],
}

describe("MealPlannerController", () => {
  const planDietPortionsUseCase = { execute: jest.fn().mockResolvedValue(PLAN) }
  const controller = new MealPlannerController(planDietPortionsUseCase as unknown as PlanDietPortionsUseCase)

  it("returns the plan in the unit system of the profile", async () => {
    const response = await controller.plan({ meals: [] })
    const [food] = response.meals[0].foods

    expect(response.unitSystem).toBe("IMPERIAL")
    expect(response.dailyTarget.calories).toBe(2000)
    expect(response.fit.deviation.calories).toBe(0.012)
    expect(food.amount).toBeCloseTo(5.29, 2)
    expect(food.householdMeasure).toEqual({ unit: "FILLET", quantity: 1.5, amountPerUnit: 3.53 })
    expect(food.food).toEqual({ id: "chicken-breast", name: "chicken-breast", category: "MEATS", nutriScore: null })
    expect(food.nutrients.fatsInGrams).toBe(3.8)
    expect(response.meals[0].status).toEqual(expect.objectContaining({ isOnTarget: true, issue: null, guidance: null }))
    expect(response.status.calories).toEqual(expect.objectContaining({ target: 2000, status: "MISSING" }))
  })

  it("accepts foods without amount and empty meals", async () => {
    const dto = await validationPipe.transform(
      {
        meals: [
          {
            name: "Almoço",
            scheduledTimeInSeconds: 43200,
            foods: [{ foodId: FOOD_ID }, { foodId: FOOD_ID, amount: 120 }],
          },
          { name: "Jantar", scheduledTimeInSeconds: 72000, foods: [] },
        ],
      },
      bodyMetadata,
    )

    expect(dto.meals[0].foods[0].amount).toBeUndefined()
    expect(dto.meals[0].foods[1].amount).toBe(120)
  })

  it("rejects a request without meals or with invalid amounts", async () => {
    await expect(validationPipe.transform({ meals: [] }, bodyMetadata)).rejects.toThrow(BadRequestException)
    await expect(
      validationPipe.transform(
        { meals: [{ name: "Almoço", scheduledTimeInSeconds: 43200, foods: [{ foodId: FOOD_ID, amount: -10 }] }] },
        bodyMetadata,
      ),
    ).rejects.toThrow(BadRequestException)
  })
})
