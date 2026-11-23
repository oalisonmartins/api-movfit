import type { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import type { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { HydrationLogRepository } from "../../domain/repositories/hydration-log.repository"
import type { HydrationLogService } from "../services/hydration-log.service"
import { ApplyClimateHydrationGoalsUseCase } from "./apply-climate-hydration-goals.use-case"

const profile = { userId: "user-1", timezone: "America/Sao_Paulo", language: "pt", unitSystem: "METRIC" }

describe("ApplyClimateHydrationGoalsUseCase", () => {
  const profileRepository = { findManyWithRecentLocation: jest.fn() }
  const hydrationLogRepository = { findOneByDate: jest.fn(), markClimateNotified: jest.fn() }
  const hydrationLogService = { findOrCreateToday: jest.fn() }
  const notificationPublisher = { notify: jest.fn() }

  const sut = new ApplyClimateHydrationGoalsUseCase(
    profileRepository as unknown as ProfileRepository,
    hydrationLogRepository as unknown as HydrationLogRepository,
    hydrationLogService as unknown as HydrationLogService,
    notificationPublisher as unknown as NotificationPublisher,
  )

  beforeEach(() => {
    jest.clearAllMocks()
    // 10h em São Paulo
    jest.useFakeTimers({ now: new Date("2026-11-23T13:00:00.000Z") })
    profileRepository.findManyWithRecentLocation.mockResolvedValue([profile])
    hydrationLogRepository.findOneByDate.mockResolvedValue(null)
    hydrationLogService.findOrCreateToday.mockResolvedValue({
      id: "log-1",
      userId: "user-1",
      dailyGoalInMl: 3020,
      climateAdjustmentInMl: 500,
      climateNotifiedAt: null,
    })
    notificationPublisher.notify.mockReturnValue(true)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("applies the climate and notifies once when the heat raised the goal", async () => {
    await sut.execute()

    expect(notificationPublisher.notify).toHaveBeenCalledWith("user-1", {
      type: "hydration-goal-notification",
      data: { message: "Dia quente hoje: sua meta de água subiu para 3,0 L." },
    })
    expect(hydrationLogRepository.markClimateNotified).toHaveBeenCalledWith(
      expect.objectContaining({ id: "log-1", userId: "user-1" }),
    )
  })

  it("keeps trying later when there is no open connection", async () => {
    notificationPublisher.notify.mockReturnValue(false)

    await sut.execute()

    expect(hydrationLogRepository.markClimateNotified).not.toHaveBeenCalled()
  })

  it("skips days already handled", async () => {
    hydrationLogRepository.findOneByDate.mockResolvedValue({ climateAdjustmentInMl: 0, climateNotifiedAt: null })

    await sut.execute()

    expect(hydrationLogService.findOrCreateToday).not.toHaveBeenCalled()
  })

  it("does not notify at night", async () => {
    jest.setSystemTime(new Date("2026-11-24T02:00:00.000Z"))

    await sut.execute()

    expect(hydrationLogService.findOrCreateToday).not.toHaveBeenCalled()
  })
})
