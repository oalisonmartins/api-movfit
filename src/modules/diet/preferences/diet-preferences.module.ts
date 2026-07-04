import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { TransactionService } from 'src/common/services/transaction.service'
import { TransactionContextService } from 'src/common/services/transaction-context.service'
import { PrismaService } from 'src/infra/database/prisma/prisma.service'
import { GetDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/get-diet-preferences.use-case'
import { UpdateDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/update-diet-preferences.use-case'
import { DietPreferencesRepository } from 'src/modules/diet/preferences/domain/repositories/diet-preferences.repository'
import { DietPreferencesController } from 'src/modules/diet/preferences/http/diet-preferences.controller'
import { PrismaDietPreferencesRepository } from 'src/modules/diet/preferences/infrastructure/repositories/prisma-diet-preferences.repository'

@Module({
  controllers: [DietPreferencesController],
  exports: [DietPreferencesRepository],
  providers: [
    UpdateDietPreferencesUseCase,
    GetDietPreferencesUseCase,
    PrismaService,
    TransactionService,
    TransactionContextService,
    RequestContextService,
    {
      provide: DietPreferencesRepository,
      useClass: PrismaDietPreferencesRepository,
    },
  ],
})
export class DietPreferencesModule {}
