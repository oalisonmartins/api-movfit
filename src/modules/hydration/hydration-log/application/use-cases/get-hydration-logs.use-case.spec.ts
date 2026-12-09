import { Test } from "@nestjs/testing"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { HydrationLogService } from "../services/hydration-log.service"
import { GetHydrationLogsUseCase } from "./get-hydration-logs.use-case"

const makeSut = async () => {
  const hydrationLogService = { findOrCreateMany: jest.fn().mockResolvedValue([]) }
  const hydrationEntryRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetHydrationLogsUseCase,
      { provide: HydrationEntryRepository, useValue: hydrationEntryRepository },
      { provide: HydrationLogService, useValue: hydrationLogService },
      {
        provide: RequestContextService,
        useValue: { getUserId: () => "user-1", getTimezone: () => "America/Sao_Paulo", getUnitSystem: () => "METRIC" },
      },
    ],
  }).compile()

  return { sut: module.get(GetHydrationLogsUseCase), hydrationLogService, hydrationEntryRepository }
}

describe("GetHydrationLogsUseCase range", () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-11-20T15:00:00.000Z"))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([
    ["a range over 366 days", "1000-01-01", "3000-01-01"],
    ["a range of 367 days", "2025-11-19", "2026-11-20"],
    ["an end date beyond today + 31 days", "2026-12-01", "2026-12-22"],
    ["an inverted range", "2026-11-20", "2026-11-10"],
  ])("rejects %s without creating logs", async (_label, from, to) => {
    const { sut, hydrationLogService } = await makeSut()

    await expect(sut.execute({ from: new Date(from), to: new Date(to) })).rejects.toMatchObject({
      code: "INVALID_HYDRATION_RANGE",
    })
    expect(hydrationLogService.findOrCreateMany).not.toHaveBeenCalled()
  })

  it("accepts a range of 366 days ending today + 31 days", async () => {
    const { sut, hydrationLogService } = await makeSut()

    await expect(sut.execute({ from: new Date("2025-12-21"), to: new Date("2026-12-21") })).resolves.toEqual({
      hydrationLogs: [],
    })
    expect(hydrationLogService.findOrCreateMany).toHaveBeenCalledTimes(1)
  })

  it("accepts the default range", async () => {
    const { sut, hydrationLogService } = await makeSut()

    await sut.execute({})

    expect(hydrationLogService.findOrCreateMany).toHaveBeenCalledTimes(1)
  })
})

describe("GetHydrationLogsUseCase queries", () => {
  const hydrationLogs = Array.from({ length: 30 }, (_, index) => ({ id: `log-${index}` }))
  const entry = (id: string) => ({
    id,
    hydrationLogId: "log-0",
    userId: "user-1",
    amountInMl: 200,
    consumedAt: new Date(),
  })

  it("reads the entries of every day in one repository call", async () => {
    const { sut, hydrationLogService, hydrationEntryRepository } = await makeSut()
    hydrationLogService.findOrCreateMany.mockResolvedValue(hydrationLogs)
    hydrationEntryRepository.findMany.mockResolvedValue([entry("entry-a"), entry("entry-b")])

    const result = await sut.execute({})

    expect(hydrationEntryRepository.findMany).toHaveBeenCalledTimes(1)
    expect(result.hydrationLogs.map(log => log.hydrationEntries.map(entry => entry.id))).toEqual(
      hydrationLogs.map((_, index) => (index === 0 ? ["entry-a", "entry-b"] : [])),
    )
  })
})
