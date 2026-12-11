import { Test, type TestingModule } from "@nestjs/testing"
import { UpdateDietUseCase } from "../../application/use-cases/update-diet.use-case"
import type { Diet } from "../../domain/entities/diet.entity"
import { UpdateDietController } from "./update-diet.controller"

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

describe("UpdateDietController", () => {
  let module: TestingModule
  let controller: UpdateDietController
  let updateDietUseCase: jest.Mocked<Pick<UpdateDietUseCase, "execute">>

  beforeEach(async () => {
    updateDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpdateDietController],
      providers: [{ provide: UpdateDietUseCase, useValue: updateDietUseCase }],
    }).compile()

    controller = module.get(UpdateDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet update and return the presented diet", async () => {
    const body = {
      name: "Cutting",
      meals: [{ name: "Almoço", scheduledTimeInSeconds: 43200, foods: [{ foodId: "food-1", amount: 200 }] }],
    }
    updateDietUseCase.execute.mockResolvedValueOnce(diet)

    const result = await controller.handle({ dietId: "diet-1" }, body)

    expect(updateDietUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1", ...body })
    expect(result).toStrictEqual({ diet: presentedDiet })
  })
})
