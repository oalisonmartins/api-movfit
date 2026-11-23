import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { DietModule } from "src/modules/diet/diet.module"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { GetHydrationLogUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-log.use-case"
import { GetHydrationLogsUseCase } from "src/modules/hydration/hydration-log/application/use-cases/get-hydration-logs.use-case"
import { HydrationLogController } from "src/modules/hydration/hydration-log/http/hydration-log.controller"
import { NotificationModule } from "src/modules/notification/notification.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ApplyClimateHydrationGoalsUseCase } from "./application/use-cases/apply-climate-hydration-goals.use-case"
import { GetHydrationProgressUseCase } from "./application/use-cases/get-hydration-progress.use-case"
import { HydrationClimateCron } from "./infra/crons/hydration-climate.cron"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule, HydrationModule, NotificationModule],
  controllers: [HydrationLogController],
  providers: [
    GetHydrationProgressUseCase,
    GetHydrationLogUseCase,
    GetHydrationLogsUseCase,
    RequestContextService,
    HydrationLogService,
    ApplyClimateHydrationGoalsUseCase,
    HydrationClimateCron,
  ],
  exports: [HydrationLogService],
})
export class HydrationLogModule {}
