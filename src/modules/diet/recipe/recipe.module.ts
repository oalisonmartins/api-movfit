import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RecipeIngredientFoodsService } from "src/modules/diet/recipe/application/services/recipe-ingredient-foods.service"
import { ArchiveRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/archive-recipe.use-case"
import { CreateRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/create-recipe.use-case"
import { DeleteRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/delete-recipe.use-case"
import { GetRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/get-recipe.use-case"
import { GetRecipesUseCase } from "src/modules/diet/recipe/application/use-cases/get-recipes.use-case"
import { UnarchiveRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/unarchive-recipe.use-case"
import { UpdateRecipeUseCase } from "src/modules/diet/recipe/application/use-cases/update-recipe.use-case"
import { RecipeRepository } from "src/modules/diet/recipe/domain/repositories/recipe.repository"
import { ArchiveRecipeController } from "src/modules/diet/recipe/http/controllers/archive-recipe.controller"
import { CreateRecipeController } from "src/modules/diet/recipe/http/controllers/create-recipe.controller"
import { DeleteRecipeController } from "src/modules/diet/recipe/http/controllers/delete-recipe.controller"
import { GetRecipeDetailsController } from "src/modules/diet/recipe/http/controllers/get-recipe-details.controller"
import { GetRecipesDetailsController } from "src/modules/diet/recipe/http/controllers/get-recipes-details.controller"
import { UnarchiveRecipeController } from "src/modules/diet/recipe/http/controllers/unarchive-recipe.controller"
import { UpdateRecipeController } from "src/modules/diet/recipe/http/controllers/update-recipe.controller"
import { PrismaRecipeRepository } from "src/modules/diet/recipe/infrastructure/repositories/prisma-recipe.repository"
import { FoodModule } from "src/modules/food/food.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UploadModule } from "src/modules/upload/upload.module"
import { RequestContextService } from "src/shared/context/request-context.service"

@Module({
  imports: [DatabaseModule, FoodModule, ProfileModule, UploadModule],
  controllers: [
    CreateRecipeController,
    GetRecipesDetailsController,
    GetRecipeDetailsController,
    UpdateRecipeController,
    ArchiveRecipeController,
    UnarchiveRecipeController,
    DeleteRecipeController,
  ],
  providers: [
    RequestContextService,
    RecipeIngredientFoodsService,
    CreateRecipeUseCase,
    GetRecipesUseCase,
    GetRecipeUseCase,
    UpdateRecipeUseCase,
    ArchiveRecipeUseCase,
    UnarchiveRecipeUseCase,
    DeleteRecipeUseCase,
    { provide: RecipeRepository, useClass: PrismaRecipeRepository },
  ],
  exports: [RecipeRepository, RecipeIngredientFoodsService],
})
export class RecipeModule {}
