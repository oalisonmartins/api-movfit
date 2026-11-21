import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { CheckWeightRemindersUseCase } from "../../application/use-cases/check-weight-reminders.use-case"

@Injectable()
export class WeightReminderCron {
  constructor(private readonly checkWeightRemindersUseCase: CheckWeightRemindersUseCase) {}

  @Cron(CronExpression.EVERY_30_MINUTES, { name: "weight-reminder", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.checkWeightRemindersUseCase.execute()
  }
}
