import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { EnrichFoodsUseCase } from "../../application/use-cases/enrich-foods.use-case"
import { SyncGenericFoodsUseCase } from "../../application/use-cases/sync-generic-foods.use-case"

@Injectable()
export class FoodEnrichmentCron {
  constructor(
    private readonly syncGenericFoodsUseCase: SyncGenericFoodsUseCase,
    private readonly enrichFoodsUseCase: EnrichFoodsUseCase,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: "food-enrichment", timeZone: "UTC" })
  async execute(): Promise<void> {
    // Primeiro os alimentos médios, para o enriquecimento já classificar os que acabaram de ser criados.
    await this.syncGenericFoodsUseCase.execute()
    await this.enrichFoodsUseCase.execute()
  }
}
