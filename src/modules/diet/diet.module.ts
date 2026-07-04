import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { TransactionService } from 'src/common/services/transaction.service'
import { TransactionContextService } from 'src/common/services/transaction-context.service'
import { PrismaService } from 'src/infra/database/prisma/prisma.service'
import { CreateDietUsecase } from 'src/modules/diet/application/usecases/create-diet.usecase'
import { DeactiveDietUsecase } from 'src/modules/diet/application/usecases/deactive-diet.usecase'
import { DeleteDietUsecase } from 'src/modules/diet/application/usecases/delete-diet.usecase'
import { GetDietsUsecase } from 'src/modules/diet/application/usecases/get-diets.usecase'
import { GetMacrosUsecase } from 'src/modules/diet/application/usecases/get-macros.usecase'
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
    GetDietsUsecase,
    CreateDietUsecase,
    DeleteDietUsecase,
    GetMacrosUsecase,
    DeactiveDietUsecase,
    {
      provide: DietRepository,
      useClass: PrismaDietRepository,
    },
  ],
})
export class DietModule {}
