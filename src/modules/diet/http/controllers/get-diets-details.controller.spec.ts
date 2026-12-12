import { Test, type TestingModule } from "@nestjs/testing"
import { GetDietsUseCase } from "../../application/use-cases/get-diets.use-case"
import type { Diet } from "../../domain/entities/diet.entity"
import { GetDietsDetailsController } from "./get-diets-details.controller"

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

describe("GetDietsDetailsController", () => {
  let module: TestingModule
  let controller: GetDietsDetailsController
  let getDietsUseCase: jest.Mocked<Pick<GetDietsUseCase, "execute">>

  beforeEach(async () => {
    getDietsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetDietsDetailsController],
      providers: [{ provide: GetDietsUseCase, useValue: getDietsUseCase }],
    }).compile()

    controller = module.get(GetDietsDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented diets with the pagination", async () => {
    const pagination = { limit: 20, offset: 0, hasMore: false }
    getDietsUseCase.execute.mockResolvedValueOnce({ items: [diet], pagination })

    const result = await controller.handle({ limit: 20, offset: 0 })

    expect(getDietsUseCase.execute).toHaveBeenCalledWith({ limit: 20, offset: 0 })
    expect(result).toStrictEqual({ pagination, diets: [presentedDiet] })
  })
})
