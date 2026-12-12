import { Test, type TestingModule } from "@nestjs/testing"
import { GetDietPreferenceDetailsUseCase } from "../../application/use-cases/get-diet-preference-details.use-case"
import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import { GetDietPreferenceDetailsController } from "./get-diet-preference-details.controller"

const dietPreference: DietPreference = {
  id: "diet-preference-1",
  userId: "user-1",
  dietType: "VEGETARIAN",
  allergies: ["gluten"],
  restrictions: ["lactose"],
  mealsPerDay: 4,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

const presentedDietPreference = {
  id: "diet-preference-1",
  allergies: ["gluten"],
  dietType: "VEGETARIAN",
  mealsPerDay: 4,
  restrictions: ["lactose"],
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

describe("GetDietPreferenceDetailsController", () => {
  let module: TestingModule
  let controller: GetDietPreferenceDetailsController
  let getDietPreferenceDetailsUseCase: jest.Mocked<Pick<GetDietPreferenceDetailsUseCase, "execute">>

  beforeEach(async () => {
    getDietPreferenceDetailsUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [GetDietPreferenceDetailsController],
      providers: [{ provide: GetDietPreferenceDetailsUseCase, useValue: getDietPreferenceDetailsUseCase }],
    }).compile()

    controller = module.get(GetDietPreferenceDetailsController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented diet preference", async () => {
    getDietPreferenceDetailsUseCase.execute.mockResolvedValueOnce({ dietPreference })

    const result = await controller.handle()

    expect(getDietPreferenceDetailsUseCase.execute).toHaveBeenCalledWith()
    expect(result).toStrictEqual({ dietPreference: presentedDietPreference })
  })
})
