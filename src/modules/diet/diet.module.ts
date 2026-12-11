import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { DietMealsService } from "src/modules/diet/application/services/diet-meals.service"
import { RecalculateDietPortionsService } from "src/modules/diet/application/services/recalculate-diet-portions.service"
import { ActivateDietUseCase } from "src/modules/diet/application/use-cases/activate-diet.use-case"
import { CreateDietUseCase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactivateDietsUseCase } from "src/modules/diet/application/use-cases/deactivate-diets.use-case"
import { DeleteDietUseCase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetActiveDietsUseCase } from "src/modules/diet/application/use-cases/get-active-diets.use-case"
import { GetDietUseCase } from "src/modules/diet/application/use-cases/get-diet.use-case"
import { GetDietMealsUseCase } from "src/modules/diet/application/use-cases/get-diet-meals.use-case"
import { GetDietsUseCase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { UpdateDietUseCase } from "src/modules/diet/application/use-cases/update-diet.use-case"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { DietController } from "src/modules/diet/http/diet.controller"
import { PrismaDietRepository } from "src/modules/diet/infrastructure/repositories/prisma-diet.repository"
import { MealModule } from "src/modules/diet/meal/meal.module"
import { RecipeModule } from "src/modules/diet/recipe/recipe.module"
import { FoodModule } from "src/modules/food/food.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { UploadModule } from "src/modules/upload/upload.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetModule } from "../macro-target/macro-target.module"
import { WorkoutModule } from "../workout/workout.module"
import { DietPreferenceRepository } from "./diet-preference/domain/repositories/diet-preference.repository"
import { PrismaDietPreferencesRepository } from "./diet-preference/infra/repositories/prisma-diet-preference.repository"
import { MealPlannerService } from "./meal-planner/application/services/meal-planner.service"
import { PlanDietPortionsUseCase } from "./meal-planner/application/use-cases/plan-diet-portions.use-case"
import { MealPlannerFoodRepository } from "./meal-planner/domain/repositories/meal-planner-food.repository"
import { MealPlannerController } from "./meal-planner/http/meal-planner.controller"
import { PrismaMealPlannerFoodRepository } from "./meal-planner/infra/repositories/prisma-meal-planner-food.repository"

@Module({
  imports: [
    DatabaseModule,
    MacroTargetModule,
    ProfileModule,
    WorkoutModule,
    MealModule,
    RecipeModule,
    FoodModule,
    UploadModule,
  ],
  controllers: [DietController, MealPlannerController],
  providers: [
    RequestContextService,
    DietMealsService,
    RecalculateDietPortionsService,
    GetDietsUseCase,
    GetDietUseCase,
    GetDietMealsUseCase,
    GetActiveDietsUseCase,
    CreateDietUseCase,
    DeleteDietUseCase,
    DeactivateDietsUseCase,
    UpdateDietUseCase,
    ActivateDietUseCase,
    MealPlannerService,
    PlanDietPortionsUseCase,
    {
      provide: MealPlannerFoodRepository,
      useClass: PrismaMealPlannerFoodRepository,
    },
    {
      provide: DietRepository,
      useClass: PrismaDietRepository,
    },
    {
      provide: DietPreferenceRepository,
      useClass: PrismaDietPreferencesRepository,
    },
  ],
  exports: [DietRepository, DietPreferenceRepository, RecalculateDietPortionsService],
})
export class DietModule {}
