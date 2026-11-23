import { RequestContextService } from "src/shared/context/request-context.service"
import { DailyStepCountRepository } from "../../domain/repositories/daily-step-count.repository"
import { InvalidStepCountDaysError } from "../errors/invalid-step-count-days.error"
import { UpsertDailyStepCountsUseCase } from "./upsert-daily-step-counts.use-case"

describe("UpsertDailyStepCountsUseCase", () => {
  const dailyStepCountRepository = { upsertMany: jest.fn() }
  const requestContext = {
    getUserId: jest.fn().mockReturnValue("user-1"),
    getTimezone: jest.fn().mockReturnValue("America/Sao_Paulo"),
  }
  const sut = new UpsertDailyStepCountsUseCase(
    dailyStepCountRepository as unknown as DailyStepCountRepository,
    requestContext as unknown as RequestContextService,
  )

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date("2026-11-22T15:00:00.000Z") })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("stores the steps of each day", async () => {
    await sut.execute({
      days: [
        { date: new Date("2026-11-21"), steps: 8000, source: "HEALTH_CONNECT" },
        { date: new Date("2026-11-22"), steps: 3000, source: "HEALTH_CONNECT" },
      ],
    })

    expect(dailyStepCountRepository.upsertMany).toHaveBeenCalledWith({
      userId: "user-1",
      days: [
        { date: new Date("2026-11-21T00:00:00.000Z"), steps: 8000, source: "HEALTH_CONNECT" },
        { date: new Date("2026-11-22T00:00:00.000Z"), steps: 3000, source: "HEALTH_CONNECT" },
      ],
    })
  })

  it("rejects repeated, future or too old days", async () => {
    const day = { steps: 1000, source: "APPLE_HEALTH" as const }

    await expect(
      sut.execute({
        days: [
          { ...day, date: new Date("2026-11-20") },
          { ...day, date: new Date("2026-11-20") },
        ],
      }),
    ).rejects.toBeInstanceOf(InvalidStepCountDaysError)
    await expect(sut.execute({ days: [{ ...day, date: new Date("2026-11-23") }] })).rejects.toBeInstanceOf(
      InvalidStepCountDaysError,
    )
    await expect(sut.execute({ days: [{ ...day, date: new Date("2026-08-01") }] })).rejects.toBeInstanceOf(
      InvalidStepCountDaysError,
    )
    expect(dailyStepCountRepository.upsertMany).not.toHaveBeenCalled()
  })
})
