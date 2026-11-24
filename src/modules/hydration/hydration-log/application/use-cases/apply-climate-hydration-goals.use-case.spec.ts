import type { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { HydrationLogRepository } from "../../domain/repositories/hydration-log.repository"
import type { HydrationLogService } from "../services/hydration-log.service"
import { ApplyClimateHydrationGoalsUseCase } from "./apply-climate-hydration-goals.use-case"

const profile = { userId: "user-1", timezone: "America/Sao_Paulo", language: "pt", unitSystem: "METRIC" }

describe("ApplyClimateHydrationGoalsUseCase", () => {
  const profileRepository = { findManyWithRecentLocation: jest.fn() }
  const hydrationLogRepository = { findOneByDate: jest.fn() }
  const hydrationLogService = { findOrCreateToday: jest.fn() }

  const sut = new ApplyClimateHydrationGoalsUseCase(
    profileRepository as unknown as ProfileRepository,
    hydrationLogRepository as unknown as HydrationLogRepository,
    hydrationLogService as unknown as HydrationLogService,
  )

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date("2026-11-23T13:00:00.000Z") })
    profileRepository.findManyWithRecentLocation.mockResolvedValue([profile])
    hydrationLogRepository.findOneByDate.mockResolvedValue(null)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("applies the climate to today's goal during the day", async () => {
    await sut.execute()

    expect(hydrationLogService.findOrCreateToday).toHaveBeenCalledWith({
      userId: "user-1",
      timezone: "America/Sao_Paulo",
    })
  })

  it("skips days whose climate was already applied", async () => {
    hydrationLogRepository.findOneByDate.mockResolvedValue({ climateAdjustmentInMl: 0 })

    await sut.execute()

    expect(hydrationLogService.findOrCreateToday).not.toHaveBeenCalled()
  })

  it("does not apply the climate at night", async () => {
    jest.setSystemTime(new Date("2026-11-24T02:00:00.000Z"))

    await sut.execute()

    expect(hydrationLogService.findOrCreateToday).not.toHaveBeenCalled()
  })
})
