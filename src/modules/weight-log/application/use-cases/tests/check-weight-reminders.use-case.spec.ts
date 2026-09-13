import { CheckWeightRemindersUseCase } from "../check-weight-reminders.use-case"

describe("CheckWeightRemindersUseCase", () => {
  // 09:00 UTC = 06:00 em America/Sao_Paulo
  const now = new Date("2026-01-16T09:00:00.000Z")

  let sut: CheckWeightRemindersUseCase

  const notificationService = {
    notify: jest.fn(),
  }

  const userRepository = {
    findManyWithLastWeightLog: jest.fn(),
    markWeightReminderSent: jest.fn(),
  }

  const makeUser = (overrides: Record<string, unknown> = {}) => ({
    id: "user-1",
    lastWeightReminderSentAt: null,
    weightLog: { date: new Date("2026-01-01T09:00:00.000Z") },
    timezone: "America/Sao_Paulo",
    locale: "pt-BR",
    ...overrides,
  })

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
    userRepository.findManyWithLastWeightLog.mockResolvedValue([makeUser()])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledWith("user-1", {
      type: "weight-log-notification",
      data: { message: "Está na hora de informar seu peso!" },
    })
    expect(userRepository.markWeightReminderSent).toHaveBeenCalledWith("user-1", now)
  })

  it("notifies a user who has never logged weight", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([makeUser({ weightLog: null })])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(userRepository.markWeightReminderSent).toHaveBeenCalledWith("user-1", now)
  })

  it("does not notify before 15 days", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      makeUser({ weightLog: { date: new Date("2026-01-02T09:00:00.000Z") } }),
    ])

    await sut.execute()

    expect(notificationService.notify).not.toHaveBeenCalled()
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("does not notify again before 15 days since the last delivery", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      makeUser({ lastWeightReminderSentAt: new Date("2026-01-10T09:00:00.000Z") }),
      makeUser({
        id: "user-2",
        weightLog: null,
        lastWeightReminderSentAt: new Date("2026-01-10T09:00:00.000Z"),
      }),
    ])

    await sut.execute()

    expect(notificationService.notify).not.toHaveBeenCalled()
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("does not notify before the reminder start hour in the user's timezone", async () => {
    // 08:59 UTC = 05:59 em America/Sao_Paulo
    jest.setSystemTime(new Date("2026-01-16T08:59:00.000Z"))
    userRepository.findManyWithLastWeightLog.mockResolvedValue([makeUser()])

    await sut.execute()

    expect(notificationService.notify).not.toHaveBeenCalled()
  })

  it("keeps trying later in the day until the notification is delivered", async () => {
    // 20:30 UTC = 17:30 em America/Sao_Paulo
    jest.setSystemTime(new Date("2026-01-16T20:30:00.000Z"))
    userRepository.findManyWithLastWeightLog.mockResolvedValue([makeUser()])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
  })

  it("does not mark an offline notification as delivered", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([makeUser()])
    notificationService.notify.mockReturnValue(false)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(userRepository.markWeightReminderSent).not.toHaveBeenCalled()
  })

  it("skips users with incomplete account without aborting the others", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      makeUser({ id: "incomplete-user", timezone: null, locale: null }),
      makeUser({ id: "due-user" }),
    ])
    notificationService.notify.mockReturnValue(true)

    await expect(sut.execute()).resolves.toBeUndefined()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(notificationService.notify).toHaveBeenCalledWith("due-user", expect.any(Object))
  })

  it("checks every user independently", async () => {
    userRepository.findManyWithLastWeightLog.mockResolvedValue([
      makeUser({ id: "due-user" }),
      makeUser({ id: "recent-user", weightLog: { date: new Date("2026-01-10T09:00:00.000Z") } }),
    ])
    notificationService.notify.mockReturnValue(true)

    await sut.execute()

    expect(notificationService.notify).toHaveBeenCalledTimes(1)
    expect(notificationService.notify).toHaveBeenCalledWith("due-user", expect.any(Object))
  })
})
