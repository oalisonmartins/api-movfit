import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { DietModule } from "src/modules/diet/diet.module"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase"
import { HydrationDataProvider } from "src/modules/hydration/domain/providers/hydration-data.provider"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { CreateHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase"
import { GetHydrationLogHistoryUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-history.usecase"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase"
import { HydrationLogController } from "src/modules/hydration/hydration-log/http/hydration-log.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { GetHydrationLogProgressUseCase } from "./application/usecases/get-hydration-log-progress.usecase"
import { GetLast7DaysHydrationLogsUseCase } from "./application/usecases/get-last-7-days-hydration-logs.usecase"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule, HydrationModule],
  controllers: [HydrationLogController],
  providers: [
    CreateHydrationLogUseCase,
    GetLast7DaysHydrationLogsUseCase,
    GetHydrationLogProgressUseCase,
    GetHydrationLogUseCase,
    GetHydrationProgressUsecase,
    GetHydrationLogHistoryUseCase,
    RequestContextService,
    HydrationLogService,
    HydrationDataProvider,
    HydrationGoalCalculator,
  ],
  exports: [HydrationLogService],
})
export class HydrationLogModule {}
