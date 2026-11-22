import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { EnrichFoodsUseCase } from "../../application/use-cases/enrich-foods.use-case"

@Injectable()
export class FoodEnrichmentCron {
  constructor(private readonly enrichFoodsUseCase: EnrichFoodsUseCase) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: "food-enrichment", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.enrichFoodsUseCase.execute()
  }
}
