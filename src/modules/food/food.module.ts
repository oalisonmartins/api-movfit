import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { SaveFoodUsecase } from 'src/modules/food/application/usecases/save-food.usecase'
import { SearchFoodsUsecase } from 'src/modules/food/application/usecases/search-foods.usecase'
import { FoodRepository } from 'src/modules/food/domain/repositories/food.repository'
import { FoodController } from 'src/modules/food/http/food.controller'
import { PrismaFoodRepository } from 'src/modules/food/infrastructure/repositories/prisma-food.repository'
import { UsersModule } from '../users/users.module'

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [FoodController],
  exports: [FoodRepository],
  providers: [
    RequestContextService,
    SearchFoodsUsecase,
    SaveFoodUsecase,
    {
      provide: FoodRepository,
      useClass: PrismaFoodRepository,
    },
  ],
})
export class FoodModule {}
