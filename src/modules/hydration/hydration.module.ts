import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { DietPreferencesModule } from "src/modules/diet/preferences/diet-preferences.module";
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service";
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase";
import { HydrationDataProvider } from "src/modules/hydration/domain/providers/hydration-data.provider";
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/entry.repository";
import { PrismaHydrationEntryRepository } from "src/modules/hydration/hydration-entry/infrastructure/repositories/prisma-hydration-entry.repository";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";
import { ProfilesModule } from "src/modules/profiles/profiles.module";
import { WorkoutPreferenceModule } from "src/modules/workout/preference/workout-preference.module";

import { PrismaHydrationLogRepository } from "./hydration-log/infrastructure/repositories/prisma-hydration-log.repository";

@Module({
  imports: [
    DatabaseModule,
    ProfilesModule,
    WorkoutPreferenceModule,
    DietPreferencesModule,
  ],
  exports: [
    HydrationEntryRepository,
    HydrationLogRepository,
    HydrationDataProvider,
    HydrationGoalCalculator,
  ],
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
})
export class HydrationModule {}
