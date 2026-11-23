import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { HydrationEntryRepository } from "src/modules/hydration/hydration-entry/domain/repositories/hydration-entry.repository"
import { PrismaHydrationEntryRepository } from "src/modules/hydration/hydration-entry/infra/repositories/prisma-hydration-entry.repository"
import { HydrationLogRepository } from "src/modules/hydration/hydration-log/domain/repositories/hydration-log.repository"
import { ProfileModule } from "src/modules/profile/profile.module"
import { DietModule } from "../diet/diet.module"
import { HealthProfileModule } from "../health-profile/health-profile.module"
import { WeatherModule } from "../weather/weather.module"
import { WorkoutModule } from "../workout/workout.module"
import { HydrationGoalService } from "./application/services/hydration-goal.service"
import { PrismaHydrationLogRepository } from "./hydration-log/infra/repositories/prisma-hydration-log.repository"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule, DietModule, HealthProfileModule, WeatherModule],
  providers: [
    HydrationGoalService,
    {
      provide: HydrationEntryRepository,
      useClass: PrismaHydrationEntryRepository,
    },
    {
      provide: HydrationLogRepository,
      useClass: PrismaHydrationLogRepository,
    },
  ],
  exports: [HydrationEntryRepository, HydrationLogRepository, HydrationGoalService],
})
export class HydrationModule {}
