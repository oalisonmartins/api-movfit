import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { SearchFoodUsecase } from "src/modules/food/application/usecases/search-food.usecase"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { FoodController } from "src/modules/food/http/food.controller"
import { PrismaFoodRepository } from "src/modules/food/infra/repositories/prisma-food.repository"
import { ProfileModule } from "../profile/profile.module"

@Module({
  imports: [DatabaseModule, ProfileModule],
  controllers: [FoodController],
  providers: [
    RequestContextService,
    SearchFoodUsecase,
    {
      provide: FoodRepository,
      useClass: PrismaFoodRepository,
    },
  ],
  exports: [FoodRepository],
})
export class FoodModule {}
