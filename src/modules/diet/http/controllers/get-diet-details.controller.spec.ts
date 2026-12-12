import { Test, type TestingModule } from "@nestjs/testing"
import { GetDietUseCase } from "../../application/use-cases/get-diet.use-case"
import type { Diet } from "../../domain/entities/diet.entity"
import { GetDietDetailsController } from "./get-diet-details.controller"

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

describe("GetDietDetailsController", () => {
  let module: TestingModule
  let controller: GetDietDetailsController
  let getDietUseCase: jest.Mocked<Pick<GetDietUseCase, "execute">>

  beforeEach(async () => {
    getDietUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetDietDetailsController],
      providers: [{ provide: GetDietUseCase, useValue: getDietUseCase }],
    }).compile()

    controller = module.get(GetDietDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented diet", async () => {
    getDietUseCase.execute.mockResolvedValueOnce(diet)

    const result = await controller.handle({ dietId: "diet-1" })

    expect(getDietUseCase.execute).toHaveBeenCalledWith({ dietId: "diet-1" })
    expect(result).toStrictEqual({ diet: presentedDiet })
  })
})
