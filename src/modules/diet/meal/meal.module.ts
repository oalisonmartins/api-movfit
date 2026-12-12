import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RecipeModule } from "src/modules/diet/recipe/recipe.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UploadModule } from "src/modules/upload/upload.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CreateMealRecipeUseCase } from "./application/use-cases/create-meal-recipe.use-case"
import { DeleteMealRecipeUseCase } from "./application/use-cases/delete-meal-recipe.use-case"
import { MealRepository } from "./domain/repositories/meal.repository"
import { CreateMealRecipeController } from "./http/controllers/create-meal-recipe.controller"
import { DeleteMealRecipeController } from "./http/controllers/delete-meal-recipe.controller"
import { PrismaMealRepository } from "./infrastructure/repositories/prisma-meal.repository"

@Module({
  imports: [DatabaseModule, RecipeModule, ProfileModule, UploadModule],
  controllers: [CreateMealRecipeController, DeleteMealRecipeController],
  exports: [MealRepository],
  providers: [
    RequestContextService,
    CreateMealRecipeUseCase,
    DeleteMealRecipeUseCase,
    { provide: MealRepository, useClass: PrismaMealRepository },
  ],
})
export class MealModule {}
