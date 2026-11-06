import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RecipeRepository } from "src/modules/diet/recipe/domain/repositories/recipe.repository"
import { PrismaRecipeRepository } from "src/modules/diet/recipe/infra/repositories/prisma-recipe.repository"

@Module({
  imports: [DatabaseModule],
  exports: [RecipeRepository],
  providers: [
    {
      provide: RecipeRepository,
      useClass: PrismaRecipeRepository,
    },
  ],
})
export class RecipeModule {}
