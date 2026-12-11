import { Test, type TestingModule } from "@nestjs/testing"
import type { ExportUserDataOutput } from "../../application/types/export-user-data.type"
import { ExportUserDataUseCase } from "../../application/use-cases/export-user-data.use-case"
import { ExportUserDataController } from "./export-user-data.controller"

describe("ExportUserDataController", () => {
  let module: TestingModule
  let controller: ExportUserDataController
  let exportUserDataUseCase: jest.Mocked<Pick<ExportUserDataUseCase, "execute">>

  beforeEach(async () => {
    exportUserDataUseCase = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [ExportUserDataController],
      providers: [
        {
          provide: ExportUserDataUseCase,
          useValue: exportUserDataUseCase,
        },
      ],
    }).compile()

    controller = module.get(ExportUserDataController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should return the presented user data export", async () => {
    const exportOutput: ExportUserDataOutput = {
      exportedAt: new Date("2026-12-11T12:00:00.000Z"),
      data: {
        account: {
          id: "user-1",
          name: "Ana Souza",
          email: "ana@example.com",
          hasPassword: true,
          authProviders: ["GOOGLE"],
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
        },
        profile: null,
        dietPreference: null,
        workoutPreference: null,
        healthProfile: null,
        macroTargetSettings: null,
        macroTargetSuggestions: [],
        dailyStepCounts: [],
        weightLogs: [{ date: new Date("2026-12-01T00:00:00.000Z"), weightInKg: 60 }],
        bodyMeasurementLogs: [],
        hydrationLogs: [],
        nutritionEntries: [],
        diets: [],
        recipes: [],
        workoutPlans: [],
        workoutSessions: [],
        customWorkoutSetTypes: [],
      },
    }

    exportUserDataUseCase.execute.mockResolvedValueOnce(exportOutput)

    const result = await controller.handle()

    expect(exportUserDataUseCase.execute).toHaveBeenCalledTimes(1)
    expect(result).toStrictEqual({
      formatVersion: 2,
      exportedAt: exportOutput.exportedAt,
      data: exportOutput.data,
    })
  })
})
