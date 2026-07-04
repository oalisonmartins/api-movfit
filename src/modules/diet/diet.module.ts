import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { TransactionService } from 'src/common/services/transaction.service'
import { TransactionContextService } from 'src/common/services/transaction-context.service'
import { PrismaService } from 'src/infra/database/prisma/prisma.service'
import { CreateDietUseCase } from 'src/modules/diet/application/use-cases/create-diet.use-case'
import { DeleteDietUseCase } from 'src/modules/diet/application/use-cases/delete-diet.use-case'
import { GetDietsUseCase } from 'src/modules/diet/application/use-cases/get-diets.use-case'
import { GetMacrosUseCase } from 'src/modules/diet/application/use-cases/get-macros.use-case'
import { DietRepository } from 'src/modules/diet/domain/repositories/diet.repository'
import { DietsController } from 'src/modules/diet/http/diets.controller'
import { PrismaDietRepository } from 'src/modules/diet/infrastructure/repositories/prisma-diet.repository'
import { DietPreferencesModule } from 'src/modules/diet/preferences/diet-preferences.module'
import { FoodsModule } from 'src/modules/foods/foods.module'
import { MealsModule } from 'src/modules/meals/meals.module'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'
import { WorkoutPreferenceModule } from 'src/modules/workout/preference/workout-preference.module'

@Module({
  imports: [
    ProfilesModule,
    DietPreferencesModule,
    WorkoutPreferenceModule,
    MealsModule,
    FoodsModule,
  ],
  controllers: [DietsController],
  exports: [DietRepository],
  providers: [
    PrismaService,
    TransactionService,
    TransactionContextService,
    RequestContextService,
    GetDietsUseCase,
    CreateDietUseCase,
    DeleteDietUseCase,
    GetMacrosUseCase,
    {
      provide: DietRepository,
      useClass: PrismaDietRepository,
    },
  ],
})
export class DietModule {}
