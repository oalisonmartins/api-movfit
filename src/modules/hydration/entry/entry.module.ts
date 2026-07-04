import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaHydrationEntryRepository } from 'src/infra/prisma/repositories/hydration/prisma-hydration-entry.repository'
import { HydrationEntryController } from 'src/modules/hydration/entry/controllers/entry.controller'
import { HydrationEntryRepository } from 'src/modules/hydration/entry/repositories/entry.repository'
import { IntakeWaterUseCase } from 'src/modules/hydration/entry/use-cases/intake-water.use-case'
import { HydrationLogModule } from 'src/modules/hydration/log/log.module'

@Module({
  imports: [DatabaseModule, HydrationLogModule],
  controllers: [HydrationEntryController],
  providers: [
    IntakeWaterUseCase,
    RequestContextService,
    {
      provide: HydrationEntryRepository,
      useClass: PrismaHydrationEntryRepository,
    },
  ],
})
export class HydrationEntryModule {}
