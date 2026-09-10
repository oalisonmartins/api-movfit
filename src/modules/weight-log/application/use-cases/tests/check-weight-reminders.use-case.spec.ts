import { CheckWeightRemindersUseCase } from "../check-weight-reminders.use-case"

describe("CheckWeightRemindersUseCase", () => {
  const now = new Date("2026-01-16T09:00:00.000Z")

  let sut: CheckWeightRemindersUseCase

  const notificationService = {
    notify: jest.fn(),
  }

  const userRepository = {
    findManyWithLastWeightLog: jest.fn(),
    markWeightReminderSent: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()

    jest.useFakeTimers()
    jest.setSystemTime(now)

    sut = new CheckWeightRemindersUseCase(notificationService as any, userRepository as any)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("notifies and records the delivery after 15 days", async () => {
    const user = {
      id: "user-1",
      lastWeightReminderSentAt: null,
      weightLogs: [{ date: new Date("2026-01-01T09:00:00.000Z") }],
      profile: {
        timezone: "America/Sao_Paulo",
        locale: "pt-BR",
      },
    }

    userRepository.findManyWithLastWeightLog.mockResolvedValue([user])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledWith("user-1", {
      type: "weight-log-notification",
      data: { message: "Está na hora de informar seu peso!" },
    })
    expect(userRepository.markWeightReminderSent).toHaveBeenCalledWith("user-1", now)
  })

  it("does not notify before 15 days", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      {
        id: "user-1",
        lastWeightReminderSentAt: null,
        weightLogs: [{ date: new Date("2026-01-02T09:00:00.000Z") }],
        profile: {
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
        },
      },
    ])

    await sut.execute()

    expect(notificationService.notify).not.toHaveBeenCalled()
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("does not notify again before 15 days since the last delivery", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      {
        id: "user-1",
        lastWeightReminderSentAt: new Date("2026-01-10T09:00:00.000Z"),
        weightLogs: [{ date: new Date("2026-01-01T09:00:00.000Z") }],
        profile: {
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
        },
      },
    ])

    await sut.execute()

    expect(notificationService.notify).not.toHaveBeenCalled()
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("does not mark an offline notification as delivered", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      {
        id: "user-1",
        lastWeightReminderSentAt: null,
        weightLogs: [{ date: new Date("2026-01-01T09:00:00.000Z") }],
        profile: {
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
        },
      },
    ])
    notificationService.notify.mockReturnValue(false)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("checks every user independently", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      {
        id: "due-user",
        lastWeightReminderSentAt: null,
        weightLogs: [{ date: new Date("2026-01-01T09:00:00.000Z") }],
        profile: {
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
        },
      },
      {
        id: "recent-user",
        lastWeightReminderSentAt: null,
        weightLogs: [{ date: new Date("2026-01-10T09:00:00.000Z") }],
        profile: {
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
        },
      },
    ])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(notificationService.notify).toHaveBeenCalledWith("due-user", expect.any(Object))
  })
})
