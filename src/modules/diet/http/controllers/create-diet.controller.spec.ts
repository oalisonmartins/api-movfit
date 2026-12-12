import { Test, type TestingModule } from "@nestjs/testing"
import { CreateDietUseCase } from "../../application/use-cases/create-diet.use-case"
import type { Diet } from "../../domain/entities/diet.entity"
import { CreateDietController } from "./create-diet.controller"

const diet: Diet = {
  id: "diet-1",
  userId: "user-1",
  macroTargetId: "macro-target-1",
  name: "Cutting",
  isActive: true,
  goal: "LOSE_FAT",
  totalCalories: 2000,
  totalProteinsInGrams: 150,
  totalCarbohydratesInGrams: 200,
  totalFatsInGrams: 60,
  totalFibersInGrams: 30,
  totalSugarsInGrams: 50,
  totalAddedSugarsInGrams: 10,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

const presentedDiet = {
  id: "diet-1",
  name: "Cutting",
  goal: "LOSE_FAT",
  isActive: true,
  macroTargetId: "macro-target-1",
  totalCalories: 2000,
  totalProteinsInGrams: 150,
  totalCarbohydratesInGrams: 200,
  totalFatsInGrams: 60,
  totalFibersInGrams: 30,
  totalAddedSugarsInGrams: 10,
  totalSugarsInGrams: 50,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

describe("CreateDietController", () => {
  let module: TestingModule
  let controller: CreateDietController
  let createDietUseCase: jest.Mocked<Pick<CreateDietUseCase, "execute">>

  beforeEach(async () => {
    createDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CreateDietController],
      providers: [{ provide: CreateDietUseCase, useValue: createDietUseCase }],
    }).compile()

    controller = module.get(CreateDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet creation and return the presented diet", async () => {
    const body = {
      name: "Cutting",
      meals: [{ name: "Almoço", scheduledTimeInSeconds: 43200, foods: [{ foodId: "food-1", amount: 200 }] }],
    }
    createDietUseCase.execute.mockResolvedValueOnce(diet)

    const result = await controller.handle(body)

    expect(createDietUseCase.execute).toHaveBeenCalledWith(body)
    expect(result).toStrictEqual({ diet: presentedDiet })
  })
})
