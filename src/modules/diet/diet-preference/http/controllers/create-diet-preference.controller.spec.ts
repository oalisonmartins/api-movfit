import { Test, type TestingModule } from "@nestjs/testing"
import { CreateDietPreferenceUseCase } from "../../application/use-cases/create-diet-preference.use-case"
import type { DietPreference } from "../../domain/entities/diet-preference.entity"
import { CreateDietPreferenceController } from "./create-diet-preference.controller"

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

describe("CreateDietPreferenceController", () => {
  let module: TestingModule
  let controller: CreateDietPreferenceController
  let createDietPreferenceUseCase: jest.Mocked<Pick<CreateDietPreferenceUseCase, "execute">>

  beforeEach(async () => {
    createDietPreferenceUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [CreateDietPreferenceController],
      providers: [{ provide: CreateDietPreferenceUseCase, useValue: createDietPreferenceUseCase }],
    }).compile()

    controller = module.get(CreateDietPreferenceController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should delegate the diet preference creation and return the presented diet preference", async () => {
    const body = { dietType: "VEGETARIAN" as const, mealsPerDay: 4, allergies: ["gluten"], restrictions: ["lactose"] }
    createDietPreferenceUseCase.execute.mockResolvedValueOnce({ dietPreference })

    const result = await controller.handle(body)

    expect(createDietPreferenceUseCase.execute).toHaveBeenCalledWith(body)
    expect(result).toStrictEqual({ dietPreference: presentedDietPreference })
  })
})
