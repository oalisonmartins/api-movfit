import { Injectable } from "@nestjs/common"
import { Cron } from "@nestjs/schedule"
import { CheckWeightRemindersUseCase } from "../application/use-cases/check-weight-reminders.use-case"

@Injectable()
export class WeightReminderCron {
  constructor(private readonly checkWeightRemindersUseCase: CheckWeightRemindersUseCase) {}

  @Cron("* * * * *", {
    name: "weight-reminder",
    timeZone: "UTC",
  })
  async execute() {
    await this.checkWeightRemindersUseCase.execute()
  }
}
