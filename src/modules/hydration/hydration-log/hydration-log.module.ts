import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { DietModule } from "src/modules/diet/diet.module"
import { HydrationGoalCalculator } from "src/modules/hydration/application/services/hydration-goal-calculator.service"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-log.use-case"
import { GetHydrationLogsHistoryUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-logs-history.use-case"
import { HydrationLogController } from "src/modules/hydration/hydration-log/http/hydration-log.controller"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { GetHydrationLogProgressUseCase } from "./application/use-cases/get-hydration-log-progress.use-case"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule, HydrationModule],
  controllers: [HydrationLogController],
  providers: [
    GetHydrationLogProgressUseCase,
    GetHydrationLogUseCase,
    GetHydrationLogsHistoryUseCase,
    RequestContextService,
    HydrationLogService,
    HydrationGoalCalculator,
  ],
  exports: [HydrationLogService],
})
export class HydrationLogModule {}
