import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { DietPreferencesModule } from "src/modules/diet/preferences/diet-preferences.module";
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service";
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase";
import { HydrationDataProvider } from "src/modules/hydration/domain/providers/hydration-data.provider";
import { HydrationModule } from "src/modules/hydration/hydration.module";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";
import { CreateHydrationLogUsecase } from "src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase";
import { GetHydrationLogHistoryUsecase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-history.usecase";
import { GetHydrationLogUsecase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase";
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository";
import { HydrationLogController } from "src/modules/hydration/hydration-log/http/hydration-log.controller";
import { ProfilesModule } from "src/modules/profiles/profiles.module";
import { WorkoutPreferenceModule } from "src/modules/workout/preference/workout-preference.module";

@Module({
  imports: [
    DatabaseModule,
    ProfilesModule,
    WorkoutPreferenceModule,
    DietPreferencesModule,
    HydrationModule,
  ],
  controllers: [HydrationLogController],
  exports: [HydrationLogRepository, HydrationLogService],
  providers: [
    CreateHydrationLogUsecase,
    GetHydrationLogUsecase,
    GetHydrationProgressUsecase,
    GetHydrationLogHistoryUsecase,
    RequestContextService,
    HydrationLogService,
    HydrationDataProvider,
    HydrationGoalCalculator,
  ],
})
export class HydrationLogModule {}
