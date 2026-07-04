import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaFoodsRepository } from 'src/infra/prisma/repositories/foods/prisma-foods.repository'
import { FoodsController } from 'src/modules/foods/controllers/foods.controller'
import { FoodsRepository } from 'src/modules/foods/repositories/foods.repository'
import { SaveFoodUseCase } from 'src/modules/foods/use-cases/save-food.use-case'
import { SearchFoodsUseCase } from 'src/modules/foods/use-cases/search-foods.use-case'
import { UsersModule } from '../users/users.module'

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [FoodsController],
  exports: [FoodsRepository],
  providers: [
    RequestContextService,
    SearchFoodsUseCase,
    SaveFoodUseCase,
    {
      provide: FoodsRepository,
      useClass: PrismaFoodsRepository,
    },
  ],
})
export class FoodsModule {}
