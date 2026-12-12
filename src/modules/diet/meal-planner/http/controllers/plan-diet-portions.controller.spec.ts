import { type ArgumentMetadata, BadRequestException, ValidationPipe } from "@nestjs/common"
import { Test, type TestingModule } from "@nestjs/testing"
import { CHICKEN_BREAST, LUNCH_TARGET } from "../../application/fixtures/planner-test-foods.fixture-spec"
import type { PlanDietPortionsOutput } from "../../application/types/plan-diet-portions.type"
import { PlanDietPortionsUseCase } from "../../application/use-cases/plan-diet-portions.use-case"
import { evaluateDayStatus } from "../../application/utils/evaluation/evaluate-day-status.util"
import { evaluateMealStatus } from "../../application/utils/evaluation/evaluate-meal-status.util"
import { PlanDietPortionsRequestDto } from "../dtos/plan-diet-portions.dto"
import { PlanDietPortionsController } from "./plan-diet-portions.controller"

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

describe("PlanDietPortionsController", () => {
  let module: TestingModule
  let controller: PlanDietPortionsController
  let planDietPortionsUseCase: jest.Mocked<Pick<PlanDietPortionsUseCase, "execute">>

  beforeEach(async () => {
    planDietPortionsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [PlanDietPortionsController],
      providers: [{ provide: PlanDietPortionsUseCase, useValue: planDietPortionsUseCase }],
    }).compile()

    controller = module.get(PlanDietPortionsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("returns the plan in the unit system of the profile", async () => {
    planDietPortionsUseCase.execute.mockResolvedValueOnce(PLAN)

    const { dietPortions } = await controller.handle({ meals: [] })

    expect(planDietPortionsUseCase.execute).toHaveBeenCalledWith({ meals: [] })
    const [food] = dietPortions.meals[0].foods

    expect(dietPortions.unitSystem).toBe("IMPERIAL")
    expect(dietPortions.dailyTarget.calories).toBe(2000)
    expect(dietPortions.fit.deviation.calories).toBe(0.012)
    expect(food.amount).toBeCloseTo(5.29, 2)
    expect(food.householdMeasure).toEqual({ unit: "FILLET", quantity: 1.5, amountPerUnit: 3.53 })
    expect(food.food).toEqual({ id: "chicken-breast", name: "chicken-breast", category: "MEATS", nutriScore: null })
    expect(food.nutrients.fatsInGrams).toBe(3.8)
    expect(dietPortions.meals[0].status).toEqual(
      expect.objectContaining({ isOnTarget: true, issue: null, guidance: null }),
    )
    expect(dietPortions.status.calories).toEqual(expect.objectContaining({ target: 2000, status: "MISSING" }))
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
