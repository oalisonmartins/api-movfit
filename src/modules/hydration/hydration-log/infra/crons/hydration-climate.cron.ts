import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { ApplyClimateHydrationGoalsUseCase } from "../../application/use-cases/apply-climate-hydration-goals.use-case"

@Injectable()
export class HydrationClimateCron {
  constructor(private readonly applyClimateHydrationGoalsUseCase: ApplyClimateHydrationGoalsUseCase) {}

  @Cron(CronExpression.EVERY_30_MINUTES, { name: "hydration-climate", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.applyClimateHydrationGoalsUseCase.execute()
  }
}
