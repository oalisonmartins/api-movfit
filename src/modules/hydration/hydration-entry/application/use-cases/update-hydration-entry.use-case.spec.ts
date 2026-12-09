import { Test } from "@nestjs/testing"
import { HydrationEntryNotFoundError } from "src/modules/hydration/application/errors/hydration-entry-not-found.error"
import { InvalidHydrationEntryError } from "src/modules/hydration/application/errors/invalid-hydration-entry.error"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { HydrationEntryRepository } from "../../domain/repositories/hydration-entry.repository"
import { UpdateHydrationEntryUseCase } from "./update-hydration-entry.use-case"

const USER_ID = "user-1"
const TIMEZONE = "America/Sao_Paulo"

const makeHydrationEntry = () => ({
  id: "entry-1",
  userId: USER_ID,
  hydrationLogId: "log-16",
  amountInMl: 300,
  consumedAt: new Date("2026-01-16T15:00:00.000Z"),
})

const makeHydrationLog = (id: string, date: string) => ({
  id,
  userId: USER_ID,
  date: new Date(date),
  dailyGoalInMl: 2500,
  totalConsumedInMl: 300,
})

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const hydrationEntryRepository = {
    findOne: jest.fn().mockResolvedValue(makeHydrationEntry()),
    update: jest.fn(),
  }
  const hydrationLogRepository = {
    findOneByEntry: jest.fn().mockResolvedValue(makeHydrationLog("log-16", "2026-01-16T00:00:00.000Z")),
  }
  const hydrationLogService = {
    findOrCreate: jest.fn().mockResolvedValue(makeHydrationLog("log-17", "2026-01-17T00:00:00.000Z")),
  }

  const module = await Test.createTestingModule({
    providers: [
      UpdateHydrationEntryUseCase,
      { provide: HydrationEntryRepository, useValue: hydrationEntryRepository },
      { provide: HydrationLogRepository, useValue: hydrationLogRepository },
      { provide: HydrationLogService, useValue: hydrationLogService },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => USER_ID, getTimezone: () => TIMEZONE, getUnitSystem: () => unitSystem },
      },
    ],
  }).compile()

  return { sut: module.get(UpdateHydrationEntryUseCase), hydrationEntryRepository, hydrationLogService }
}

describe("UpdateHydrationEntryUseCase", () => {
  it("keeps the entry in the same log, leaving the total adjustment to the repository", async () => {
    const { sut, hydrationEntryRepository, hydrationLogService } = await makeSut()

    await sut.execute({ hydrationEntryId: "entry-1", hydrationLogId: "log-16", amount: 500 })

    expect(hydrationLogService.findOrCreate).not.toHaveBeenCalled()
    expect(hydrationEntryRepository.update).toHaveBeenCalledWith({
      userId: USER_ID,
      hydrationEntryId: "entry-1",
      fromHydrationLogId: "log-16",
      toHydrationLogId: "log-16",
      amountInMl: 500,
      consumedAt: new Date("2026-01-16T15:00:00.000Z"),
    })
  })

  it("moves the entry to the log of the new consumption day, reverting the previous amount", async () => {
    const { sut, hydrationEntryRepository, hydrationLogService } = await makeSut()
    const consumedAt = new Date("2026-01-17T15:00:00.000Z")

    await sut.execute({ hydrationEntryId: "entry-1", hydrationLogId: "log-16", amount: 450, consumedAt })

    expect(hydrationLogService.findOrCreate).toHaveBeenCalledWith({
      userId: USER_ID,
      date: new Date("2026-01-17T00:00:00.000Z"),
      timezone: TIMEZONE,
    })
    expect(hydrationEntryRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({
        fromHydrationLogId: "log-16",
        toHydrationLogId: "log-17",
        amountInMl: 450,
        consumedAt,
      }),
    )
  })

  it("keeps the stored amount when only the consumption time changes", async () => {
    const { sut, hydrationEntryRepository } = await makeSut()

    await sut.execute({
      hydrationEntryId: "entry-1",
      hydrationLogId: "log-16",
      consumedAt: new Date("2026-01-16T18:00:00.000Z"),
    })

    expect(hydrationEntryRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ toHydrationLogId: "log-16", amountInMl: undefined }),
    )
  })

  it("converts an amount informed in fluid ounces to whole milliliters", async () => {
    const { sut, hydrationEntryRepository } = await makeSut("IMPERIAL")

    await sut.execute({ hydrationEntryId: "entry-1", hydrationLogId: "log-16", amount: 16 })

    expect(hydrationEntryRepository.update).toHaveBeenCalledWith(expect.objectContaining({ amountInMl: 473 }))
  })

  it.each([
    ["an amount over 5000 ml", { amount: 5001 }],
    ["a consumption time over 5 minutes ahead", { consumedAt: new Date(Date.now() + 10 * 60 * 1000) }],
  ])("rejects %s without updating", async (_label, change) => {
    const { sut, hydrationEntryRepository } = await makeSut()

    await expect(
      sut.execute({ hydrationEntryId: "entry-1", hydrationLogId: "log-16", ...change }),
    ).rejects.toBeInstanceOf(InvalidHydrationEntryError)
    expect(hydrationEntryRepository.update).not.toHaveBeenCalled()
  })

  it("throws when the entry does not belong to the user", async () => {
    const { sut, hydrationEntryRepository } = await makeSut()
    hydrationEntryRepository.findOne.mockResolvedValue(null)

    await expect(
      sut.execute({ hydrationEntryId: "entry-1", hydrationLogId: "log-16", amount: 500 }),
    ).rejects.toBeInstanceOf(HydrationEntryNotFoundError)
    expect(hydrationEntryRepository.update).not.toHaveBeenCalled()
  })
})
