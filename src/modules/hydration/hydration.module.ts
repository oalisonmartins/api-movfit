import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service";
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase";
import { HydrationDataProvider } from "src/modules/hydration/domain/providers/hydration-data.provider";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";
import { PrismaHydrationEntryRepository } from "src/modules/hydration/hydration-entry/infrastructure/repositories/prisma-hydration-entry.repository";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";
import { ProfileModule } from "src/modules/profile/profile.module";

import { DietModule } from "../diet/diet.module";
import { WorkoutModule } from "../workout/workout.module";
import { HydrationController } from "./http/hydration.controller";
import { PrismaHydrationLogRepository } from "./hydration-log/infrastructure/repositories/prisma-hydration-log.repository";

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule],
  controllers: [HydrationController],
  providers: [
    RequestContextService,
    HydrationLogService,
    HydrationDataProvider,
    HydrationGoalCalculator,
    GetHydrationProgressUsecase,
    {
      provide: HydrationEntryRepository,
      useClass: PrismaHydrationEntryRepository,
    },
    {
      provide: HydrationLogRepository,
      useClass: PrismaHydrationLogRepository,
    },
  ],
  exports: [HydrationEntryRepository, HydrationLogRepository, HydrationDataProvider, HydrationGoalCalculator],
})
export class HydrationModule {}
