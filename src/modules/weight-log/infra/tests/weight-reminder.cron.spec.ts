import { WeightReminderCron } from "../weight-reminder.cron"

jest.mock("@nestjs/schedule", () => ({
  Cron: () => () => undefined,
  CronExpression: () => {},
}))

describe("WeightReminderCron", () => {
  let sut: WeightReminderCron

  const checkWeightRemindersUseCase = {
    execute: jest.fn().mockResolvedValue(undefined),
  }

  beforeEach(() => {
    sut = new WeightReminderCron(checkWeightRemindersUseCase as any)
  })

  it("delegates execution to the reminder use case", async () => {
    await sut.execute()

    expect(checkWeightRemindersUseCase.execute).toHaveBeenCalledTimes(1)
  })
})
