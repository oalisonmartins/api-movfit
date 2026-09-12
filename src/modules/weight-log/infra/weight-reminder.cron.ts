import { Injectable, Logger } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { CheckWeightRemindersUseCase } from "../application/use-cases/check-weight-reminders.use-case"

@Injectable()
export class WeightReminderCron {
  constructor(private readonly checkWeightRemindersUseCase: CheckWeightRemindersUseCase) {}

  private readonly logger = new Logger()

  @Cron(CronExpression.EVERY_MINUTE, {
    name: "weight-reminder",
    timeZone: "UTC",
  })
  async execute() {
    this.logger.debug("Cron executou o use case.")
    await this.checkWeightRemindersUseCase.execute()
  }
}
