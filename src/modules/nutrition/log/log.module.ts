import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaNutritionLogRepository } from 'src/infra/prisma/repositories/nutrition/prisma-nutrition-log.repository'
import { DietModule } from 'src/modules/diet/diet.module'
import { NutritionLogController } from 'src/modules/nutrition/log/controllers/nutrition-log.controller'
import { NutritionLogRepository } from 'src/modules/nutrition/log/repositories/log.repository'
import { GetNutritionProgressUseCase } from 'src/modules/nutrition/log/use-cases/get-progress.use-case'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'

@Module({
  imports: [DatabaseModule, DietModule, ProfilesModule],
  controllers: [NutritionLogController],
  exports: [NutritionLogRepository],
  providers: [
    GetNutritionProgressUseCase,
    RequestContextService,
    {
      provide: NutritionLogRepository,
      useClass: PrismaNutritionLogRepository,
    },
  ],
})
export class NutritionLogModule {}
