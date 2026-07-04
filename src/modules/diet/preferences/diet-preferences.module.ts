import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { GetDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/get-diet-preferences.use-case'
import { UpdateDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/update-diet-preferences.use-case'
import { DietPreferencesRepository } from 'src/modules/diet/preferences/domain/repositories/diet-preferences.repository'
import { DietPreferencesController } from 'src/modules/diet/preferences/http/diet-preferences.controller'
import { PrismaDietPreferencesRepository } from 'src/modules/diet/preferences/infrastructure/repositories/prisma-diet-preferences.repository'

@Module({
  imports: [DatabaseModule],
  controllers: [DietPreferencesController],
  exports: [DietPreferencesRepository],
  providers: [
    UpdateDietPreferencesUseCase,
    GetDietPreferencesUseCase,
    RequestContextService,
    {
      provide: DietPreferencesRepository,
      useClass: PrismaDietPreferencesRepository,
    },
  ],
})
export class DietPreferencesModule {}
