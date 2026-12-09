import { Test } from "@nestjs/testing"
import { InvalidHydrationEntryError } from "src/modules/hydration/application/errors/invalid-hydration-entry.error"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { CreateHydrationEntryUseCase } from "./create-hydration-entry.use-case"

const makeSut = async () => {
  const hydrationEntryRepository = {
    create: jest.fn().mockResolvedValue({
      id: "entry-1",
      userId: "user-1",
      hydrationLogId: "log-1",
      amountInMl: 500,
      consumedAt: new Date(),
    }),
  }
  const hydrationLogService = { findOrCreate: jest.fn().mockResolvedValue({ id: "log-1" }) }

  const module = await Test.createTestingModule({
    providers: [
      CreateHydrationEntryUseCase,
      { provide: HydrationEntryRepository, useValue: hydrationEntryRepository },
      { provide: HydrationLogService, useValue: hydrationLogService },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getTimezone: () => "America/Sao_Paulo", getUnitSystem: () => "METRIC" },
      },
    ],
  }).compile()

  return { sut: module.get(CreateHydrationEntryUseCase), hydrationEntryRepository, hydrationLogService }
}

describe("CreateHydrationEntryUseCase", () => {
  it("creates an entry within the bounds", async () => {
    const { sut, hydrationEntryRepository } = await makeSut()

    await sut.execute({ amount: 500 })

    expect(hydrationEntryRepository.create).toHaveBeenCalledWith(expect.objectContaining({ amountInMl: 500 }))
  })

  it.each([
    ["an amount over 5000 ml", { amount: 5001 }],
    ["an amount rounded to 0 ml", { amount: 0.4 }],
    ["a consumption time over 5 minutes ahead", { amount: 500, consumedAt: new Date(Date.now() + 10 * 60 * 1000) }],
  ])("rejects %s before touching the database", async (_label, input) => {
    const { sut, hydrationEntryRepository, hydrationLogService } = await makeSut()

    await expect(sut.execute(input)).rejects.toBeInstanceOf(InvalidHydrationEntryError)
    expect(hydrationLogService.findOrCreate).not.toHaveBeenCalled()
    expect(hydrationEntryRepository.create).not.toHaveBeenCalled()
  })
})
