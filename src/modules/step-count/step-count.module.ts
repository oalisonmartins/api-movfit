import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileModule } from "../profile/profile.module"
import { DeleteDailyStepCountsUseCase } from "./application/use-cases/delete-daily-step-counts.use-case"
import { UpsertDailyStepCountsUseCase } from "./application/use-cases/upsert-daily-step-counts.use-case"
import { DailyStepCountRepository } from "./domain/repositories/daily-step-count.repository"
import { StepCountController } from "./http/step-count.controller"
import { PrismaDailyStepCountRepository } from "./infra/repositories/prisma-daily-step-count.repository"

@Module({
  imports: [DatabaseModule, ProfileModule],
  controllers: [StepCountController],
  providers: [
    UpsertDailyStepCountsUseCase,
    DeleteDailyStepCountsUseCase,
    RequestContextService,
    {
      provide: DailyStepCountRepository,
      useClass: PrismaDailyStepCountRepository,
    },
  ],
})
export class StepCountModule {}
