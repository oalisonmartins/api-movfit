import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { DietMealsService } from "src/modules/diet/application/services/diet-meals.service"
import { RecalculateDietPortionsService } from "src/modules/diet/application/services/recalculate-diet-portions.service"
import { ActivateDietUseCase } from "src/modules/diet/application/use-cases/activate-diet.use-case"
import { CreateDietUseCase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactivateDietUseCase } from "src/modules/diet/application/use-cases/deactivate-diet.use-case"
import { DeleteDietUseCase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetActiveDietUseCase } from "src/modules/diet/application/use-cases/get-active-diet.use-case"
import { GetDietUseCase } from "src/modules/diet/application/use-cases/get-diet.use-case"
import { GetDietMealsUseCase } from "src/modules/diet/application/use-cases/get-diet-meals.use-case"
import { GetDietsUseCase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { UpdateDietUseCase } from "src/modules/diet/application/use-cases/update-diet.use-case"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { ActivateDietController } from "src/modules/diet/http/controllers/activate-diet.controller"
import { CreateDietController } from "src/modules/diet/http/controllers/create-diet.controller"
import { DeactivateDietController } from "src/modules/diet/http/controllers/deactivate-diet.controller"
import { DeleteDietController } from "src/modules/diet/http/controllers/delete-diet.controller"
import { GetActiveDietController } from "src/modules/diet/http/controllers/get-active-diet.controller"
import { GetDietDetailsController } from "src/modules/diet/http/controllers/get-diet-details.controller"
import { GetDietMealsController } from "src/modules/diet/http/controllers/get-diet-meals.controller"
import { GetDietsDetailsController } from "src/modules/diet/http/controllers/get-diets-details.controller"
import { UpdateDietController } from "src/modules/diet/http/controllers/update-diet.controller"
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
import { PrismaDietPreferenceRepository } from "./diet-preference/infrastructure/repositories/prisma-diet-preference.repository"
import { MealPlannerService } from "./meal-planner/application/services/meal-planner.service"
import { PlanDietPortionsUseCase } from "./meal-planner/application/use-cases/plan-diet-portions.use-case"
import { MealPlannerFoodRepository } from "./meal-planner/domain/repositories/meal-planner-food.repository"
import { PlanDietPortionsController } from "./meal-planner/http/controllers/plan-diet-portions.controller"
import { PrismaMealPlannerFoodRepository } from "./meal-planner/infrastructure/repositories/prisma-meal-planner-food.repository"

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
  controllers: [
    ActivateDietController,
    CreateDietController,
    DeactivateDietController,
    DeleteDietController,
    GetActiveDietController,
    GetDietDetailsController,
    GetDietMealsController,
    GetDietsDetailsController,
    UpdateDietController,
    PlanDietPortionsController,
  ],
  providers: [
    RequestContextService,
    DietMealsService,
    RecalculateDietPortionsService,
    GetDietsUseCase,
    GetDietUseCase,
    GetDietMealsUseCase,
    GetActiveDietUseCase,
    CreateDietUseCase,
    DeleteDietUseCase,
    DeactivateDietUseCase,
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
      useClass: PrismaDietPreferenceRepository,
    },
  ],
  exports: [DietRepository, DietPreferenceRepository, RecalculateDietPortionsService],
})
export class DietModule {}
