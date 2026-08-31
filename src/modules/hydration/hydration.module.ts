import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { PrismaHydrationEntryRepository } from "src/modules/hydration/hydration-entry/infra/repositories/prisma-hydration-entry.repository"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { ProfileModule } from "src/modules/profile/profile.module"

import { DietModule } from "../diet/diet.module"
import { WorkoutModule } from "../workout/workout.module"
import { GetHydrationDataUseCase } from "./application/use-cases/get-hydration-data.use-case"
import { PrismaHydrationLogRepository } from "./hydration-log/infra/repositories/prisma-hydration-log.repository"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule],
  providers: [
    RequestContextService,
    GetHydrationDataUseCase,
    HydrationGoalCalculator,
    {
      provide: HydrationEntryRepository,
      useClass: PrismaHydrationEntryRepository,
    },
    {
      provide: HydrationLogRepository,
      useClass: PrismaHydrationLogRepository,
    },
  ],
  exports: [HydrationEntryRepository, HydrationLogRepository, HydrationGoalCalculator, GetHydrationDataUseCase],
})
export class HydrationModule {}
