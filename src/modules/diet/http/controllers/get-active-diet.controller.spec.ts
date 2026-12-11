import { Test, type TestingModule } from "@nestjs/testing"
import { GetActiveDietsUseCase } from "../../application/use-cases/get-active-diets.use-case"
import type { Diet } from "../../domain/entities/diet.entity"
import { GetActiveDietController } from "./get-active-diet.controller"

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

describe("GetActiveDietController", () => {
  let module: TestingModule
  let controller: GetActiveDietController
  let getActiveDietsUseCase: jest.Mocked<Pick<GetActiveDietsUseCase, "execute">>

  beforeEach(async () => {
    getActiveDietsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetActiveDietController],
      providers: [{ provide: GetActiveDietsUseCase, useValue: getActiveDietsUseCase }],
    }).compile()

    controller = module.get(GetActiveDietController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented active diets", async () => {
    getActiveDietsUseCase.execute.mockResolvedValueOnce([diet])

    const result = await controller.handle()

    expect(getActiveDietsUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toStrictEqual({ diets: [presentedDiet] })
  })
})
