import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NutritionEntryRepository } from "../../domain/repositories/nutrition-entry.repository"
import { GetNutritionEntriesUseCase } from "./get-nutrition-entries.use-case"

const makeSut = async () => {
  const nutritionEntryRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetNutritionEntriesUseCase,
      { provide: NutritionEntryRepository, useValue: nutritionEntryRepository },
      {
        provide: RequestContextService,
        useValue: {
          getUserId: () => "user-1",
          getLanguage: () => "pt",
          getTimezone: () => "UTC",
          getUnitSystem: () => "METRIC",
        },
      },
    ],
  }).compile()

  return { sut: module.get(GetNutritionEntriesUseCase), nutritionEntryRepository }
}

describe("GetNutritionEntriesUseCase range", () => {
  it.each([
    ["a range of 367 days", "2025-11-19", "2026-11-20"],
    ["an inverted range", "2026-11-20", "2026-11-10"],
  ])("rejects %s without querying", async (_label, from, to) => {
    const { sut, nutritionEntryRepository } = await makeSut()

    await expect(sut.execute({ from: new Date(from), to: new Date(to) })).rejects.toMatchObject({
      code: "INVALID_DATE_RANGE",
    })
    expect(nutritionEntryRepository.findMany).not.toHaveBeenCalled()
  })

  it("accepts a range of 366 days", async () => {
    const { sut, nutritionEntryRepository } = await makeSut()

    await expect(sut.execute({ from: new Date("2025-11-20"), to: new Date("2026-11-20") })).resolves.toEqual({
      unitSystem: "METRIC",
      nutritionEntries: [],
    })
    expect(nutritionEntryRepository.findMany).toHaveBeenCalledTimes(1)
  })
})
