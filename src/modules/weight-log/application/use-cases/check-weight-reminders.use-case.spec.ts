import { Test } from "@nestjs/testing"
import { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import type { UserWithLastWeightLog } from "src/modules/user/domain/repositories/types/user-with-last-weight-log.type"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { CheckWeightRemindersUseCase } from "./check-weight-reminders.use-case"

const NOW = new Date("2026-11-21T12:00:00.000Z")

const makeUserWithLastWeightLog = ({
  lastWeightReminderSentAt = null,
  weightLogDate = new Date("2026-11-01T00:00:00.000Z"),
  timezone = "America/Sao_Paulo",
  language = "pt",
}: {
  lastWeightReminderSentAt?: Date | null
  weightLogDate?: Date | null
  timezone?: string
  language?: string
} = {}): UserWithLastWeightLog =>
  ({
    user: { id: "user-1", lastWeightReminderSentAt },
    profile: { timezone, language },
    weightLog: weightLogDate ? { date: weightLogDate } : null,
  }) as unknown as UserWithLastWeightLog

const makeSut = async (usersWithLastWeightLog: UserWithLastWeightLog[], isConnected = true) => {
  const userRepository = {
    findManyWithLastWeightLog: jest.fn().mockResolvedValue(usersWithLastWeightLog),
    markWeightReminderSent: jest.fn().mockResolvedValue(undefined),
  }
  const notificationPublisher = { notify: jest.fn().mockReturnValue(isConnected) }

  const module = await Test.createTestingModule({
    providers: [
      CheckWeightRemindersUseCase,
      { provide: UserRepository, useValue: userRepository },
      { provide: NotificationPublisher, useValue: notificationPublisher },
    ],
  }).compile()

  return { sut: module.get(CheckWeightRemindersUseCase), userRepository, notificationPublisher }
}

describe("CheckWeightRemindersUseCase", () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(NOW)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("notifies a connected user without a weight log for 14 days and records the reminder", async () => {
    const { sut, userRepository, notificationPublisher } = await makeSut([makeUserWithLastWeightLog()])

    await sut.execute()

    expect(notificationPublisher.notify).toHaveBeenCalledWith("user-1", {
      type: "weight-log-notification",
      data: { message: "Está na hora de registrar seu peso." },
    })
    expect(userRepository.markWeightReminderSent).toHaveBeenCalledWith("user-1", NOW)
  })

  it("uses the profile language", async () => {
    const { sut, notificationPublisher } = await makeSut([makeUserWithLastWeightLog({ language: "en" })])

    await sut.execute()

    expect(notificationPublisher.notify).toHaveBeenCalledWith("user-1", {
      type: "weight-log-notification",
      data: { message: "It's time to log your weight." },
    })
  })

  it("skips users with a recent weight log or a recent reminder", async () => {
    const { sut, notificationPublisher } = await makeSut([
      makeUserWithLastWeightLog({ weightLogDate: new Date("2026-11-15T00:00:00.000Z") }),
      makeUserWithLastWeightLog({ lastWeightReminderSentAt: new Date("2026-11-14T12:00:00.000Z") }),
    ])

    await sut.execute()

    expect(notificationPublisher.notify).not.toHaveBeenCalled()
  })

  it("waits until 7 am in the user timezone", async () => {
    const { sut, notificationPublisher } = await makeSut([makeUserWithLastWeightLog({ timezone: "Asia/Tokyo" })])
    jest.setSystemTime(new Date("2026-11-20T21:00:00.000Z"))

    await sut.execute()

    expect(notificationPublisher.notify).not.toHaveBeenCalled()
  })

  it("does not record the reminder when the user is offline", async () => {
    const { sut, userRepository } = await makeSut([makeUserWithLastWeightLog({ weightLogDate: null })], false)

    await sut.execute()

    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })
})
