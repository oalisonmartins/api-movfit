import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { DeleteOrphanImagesUseCase } from "../../application/use-cases/delete-orphan-images.use-case"

@Injectable()
export class OrphanImagesCron {
  constructor(private readonly deleteOrphanImagesUseCase: DeleteOrphanImagesUseCase) {}

  @Cron(CronExpression.EVERY_DAY_AT_4AM, { name: "orphan-images", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.deleteOrphanImagesUseCase.execute()
  }
}
