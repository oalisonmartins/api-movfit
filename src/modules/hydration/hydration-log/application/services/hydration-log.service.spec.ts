import type { HydrationGoalService } from "src/modules/hydration/application/services/hydration-goal.service"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"
import type { HydrationLogRepository } from "../../domain/repositories/hydration-log.repository"
import { HydrationLogService } from "./hydration-log.service"

const TIMEZONE = "America/Sao_Paulo"

const makeLog = (overrides: Partial<HydrationLog>): HydrationLog => ({
  id: "log-1",
  userId: "user-1",
  date: new Date("2026-11-23T00:00:00.000Z"),
  dailyGoalInMl: 2520,
  totalConsumedInMl: 0,
  baseGoalInMl: 2520,
  trainingAdjustmentInMl: 0,
  reproductiveAdjustmentInMl: 0,
  climateAdjustmentInMl: null,
  maxApparentTemperatureInCelsius: null,
  climateNotifiedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const goal = (date: Date, climateAdjustmentInMl: number | null) => ({
  date,
  dailyGoalInMl: 2520 + (climateAdjustmentInMl ?? 0),
  baseGoalInMl: 2520,
  trainingAdjustmentInMl: 0,
  reproductiveAdjustmentInMl: 0,
  climateAdjustmentInMl,
  maxApparentTemperatureInCelsius: climateAdjustmentInMl === null ? null : 31,
})

describe("HydrationLogService", () => {
  const hydrationLogRepository = {
    findOneByDate: jest.fn(),
    create: jest.fn(),
    updateDailyGoal: jest.fn(),
    findMany: jest.fn(),
  }
  const hydrationGoalService = { calculateForDays: jest.fn() }
  const sut = new HydrationLogService(
    hydrationLogRepository as unknown as HydrationLogRepository,
    hydrationGoalService as unknown as HydrationGoalService,
  )

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date("2026-11-23T18:00:00.000Z") })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("never recalculates past days", async () => {
    const pastLog = makeLog({ date: new Date("2026-11-20T00:00:00.000Z") })
    hydrationLogRepository.findOneByDate.mockResolvedValue(pastLog)

    await expect(sut.findOrCreate({ userId: "user-1", date: pastLog.date, timezone: TIMEZONE })).resolves.toBe(pastLog)
    expect(hydrationGoalService.calculateForDays).not.toHaveBeenCalled()
  })

  it("passes the frozen climate of today's log and saves the new breakdown", async () => {
    const todayLog = makeLog({ climateAdjustmentInMl: 500, maxApparentTemperatureInCelsius: 31, dailyGoalInMl: 3020 })
    hydrationLogRepository.findOneByDate.mockResolvedValue(todayLog)
    hydrationGoalService.calculateForDays.mockResolvedValue([
      { ...goal(todayLog.date, 500), trainingAdjustmentInMl: 600, dailyGoalInMl: 3620 },
    ])

    await sut.findOrCreate({ userId: "user-1", date: todayLog.date, timezone: TIMEZONE })

    expect(hydrationGoalService.calculateForDays).toHaveBeenCalledWith({
      userId: "user-1",
      timezone: TIMEZONE,
      days: [
        { date: todayLog.date, frozenClimate: { climateAdjustmentInMl: 500, maxApparentTemperatureInCelsius: 31 } },
      ],
    })
    expect(hydrationLogRepository.updateDailyGoal).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "log-1",
        dailyGoalInMl: 3620,
        trainingAdjustmentInMl: 600,
        climateAdjustmentInMl: 500,
      }),
    )
  })

  it("does not write when nothing changed", async () => {
    const todayLog = makeLog({})
    hydrationLogRepository.findOneByDate.mockResolvedValue(todayLog)
    hydrationGoalService.calculateForDays.mockResolvedValue([goal(todayLog.date, null)])

    await sut.findOrCreate({ userId: "user-1", date: todayLog.date, timezone: TIMEZONE })

    expect(hydrationLogRepository.updateDailyGoal).not.toHaveBeenCalled()
  })

  it("creates missing days with the goal of each day", async () => {
    hydrationLogRepository.findMany.mockResolvedValue([])
    const from = new Date("2026-11-22T00:00:00.000Z")
    const to = new Date("2026-11-23T00:00:00.000Z")
    hydrationGoalService.calculateForDays.mockResolvedValue([goal(from, null), goal(to, 250)])
    hydrationLogRepository.create.mockImplementation(({ data }) => Promise.resolve(makeLog(data)))

    const logs = await sut.findOrCreateMany({ userId: "user-1", timezone: TIMEZONE, range: { from, to } })

    expect(hydrationLogRepository.create).toHaveBeenCalledTimes(2)
    expect(logs.map(log => log.dailyGoalInMl)).toEqual([2770, 2520])
  })
})
