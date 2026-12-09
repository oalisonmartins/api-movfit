import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { AddMealRecipeUseCase } from "src/modules/diet/meal/application/use-cases/add-meal-recipe.use-case"
import { RemoveMealRecipeUseCase } from "src/modules/diet/meal/application/use-cases/remove-meal-recipe.use-case"
import { MealRepository } from "src/modules/diet/meal/domain/repositories/meal.repository"
import { MealController } from "src/modules/diet/meal/http/meal.controller"
import { PrismaMealRepository } from "src/modules/diet/meal/infra/repositories/prisma-meal.repository"
import { RecipeModule } from "src/modules/diet/recipe/recipe.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UploadModule } from "src/modules/upload/upload.module"
import { RequestContextService } from "src/shared/context/request-context.service"

@Module({
  imports: [DatabaseModule, RecipeModule, ProfileModule, UploadModule],
  controllers: [MealController],
  exports: [MealRepository],
  providers: [
    RequestContextService,
    AddMealRecipeUseCase,
    RemoveMealRecipeUseCase,
    {
      provide: MealRepository,
      useClass: PrismaMealRepository,
    },
  ],
})
export class MealModule {}
