import { Test, type TestingModule } from "@nestjs/testing"
import { UpdateDietPreferenceUseCase } from "../../application/use-cases/update-diet-preference.use-case"
import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import { UpdateDietPreferenceController } from "./update-diet-preference.controller"

const dietPreference: DietPreference = {
  id: "diet-preference-1",
  userId: "user-1",
  dietType: "VEGAN",
  allergies: ["gluten"],
  restrictions: ["lactose"],
  mealsPerDay: 5,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

const presentedDietPreference = {
  id: "diet-preference-1",
  allergies: ["gluten"],
  dietType: "VEGAN",
  mealsPerDay: 5,
  restrictions: ["lactose"],
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-02T00:00:00.000Z"),
}

describe("UpdateDietPreferenceController", () => {
  let module: TestingModule
  let controller: UpdateDietPreferenceController
  let updateDietPreferenceUseCase: jest.Mocked<Pick<UpdateDietPreferenceUseCase, "execute">>

  beforeEach(async () => {
    updateDietPreferenceUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [UpdateDietPreferenceController],
      providers: [{ provide: UpdateDietPreferenceUseCase, useValue: updateDietPreferenceUseCase }],
    }).compile()

    controller = module.get(UpdateDietPreferenceController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet preference update and return the presented diet preference", async () => {
    const body = { dietType: "VEGAN" as const, mealsPerDay: 5 }
    updateDietPreferenceUseCase.execute.mockResolvedValueOnce({ dietPreference })

    const result = await controller.handle(body)

    expect(updateDietPreferenceUseCase.execute).toHaveBeenCalledWith(body)
    expect(result).toStrictEqual({ dietPreference: presentedDietPreference })
  })
})
