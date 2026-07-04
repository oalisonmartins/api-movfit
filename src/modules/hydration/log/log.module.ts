import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaHydrationLogRepository } from 'src/infra/prisma/repositories/hydration/prisma-hydration-log.repository'
import { DietPreferencesModule } from 'src/modules/diet/preferences/diet-preferences.module'
import { HydrationLogController } from 'src/modules/hydration/log/controllers/log.controller'
import { HydrationLogRepository } from 'src/modules/hydration/log/repositories/log.repository'
import { CreateHydrationLogUseCase } from 'src/modules/hydration/log/use-cases/create-log.use-case'
import { GetHydrationHistoryUseCase } from 'src/modules/hydration/log/use-cases/get-history.use-case'
import { GetHydrationLogUseCase } from 'src/modules/hydration/log/use-cases/get-log.use-case'
import { GetHydrationProgressUseCase } from 'src/modules/hydration/log/use-cases/get-progress.use-case'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'
import { WorkoutPreferenceModule } from 'src/modules/workout/preference/workout-preference.module'

@Module({
  imports: [DatabaseModule, ProfilesModule, WorkoutPreferenceModule, DietPreferencesModule],
  controllers: [HydrationLogController],
  exports: [HydrationLogRepository],
  providers: [
    CreateHydrationLogUseCase,
    GetHydrationLogUseCase,
    GetHydrationProgressUseCase,
    GetHydrationHistoryUseCase,
    RequestContextService,
    {
      provide: HydrationLogRepository,
      useClass: PrismaHydrationLogRepository,
    },
  ],
})
export class HydrationLogModule {}
