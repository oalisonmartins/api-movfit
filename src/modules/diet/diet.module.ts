import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { CreateDietUsecase } from "src/modules/diet/application/use-cases/create-diet.use-case"
import { DeactiveDietUsecase } from "src/modules/diet/application/use-cases/deactive-diet.use-case"
import { DeleteDietUsecase } from "src/modules/diet/application/use-cases/delete-diet.use-case"
import { GetDietsUsecase } from "src/modules/diet/application/use-cases/get-diets.use-case"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { DietController } from "src/modules/diet/http/diet.controller"
import { PrismaDietRepository } from "src/modules/diet/infra/repositories/prisma-diet.repository"
import { MealModule } from "src/modules/diet/meal/meal.module"
import { FoodModule } from "src/modules/food/food.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { MacroTargetModule } from "../macro-target/macro-target.module"
import { WorkoutModule } from "../workout/workout.module"
import { DietPreferenceRepository } from "./diet-preference/domain/repositories/diet-preference.repository"
import { PrismaDietPreferencesRepository } from "./diet-preference/infra/repositories/prisma-diet-preference.repository"

@Module({
  imports: [DatabaseModule, MacroTargetModule, ProfileModule, WorkoutModule, MealModule, FoodModule],
  controllers: [DietController],
  providers: [
    RequestContextService,
    GetDietsUsecase,
    CreateDietUsecase,
    DeleteDietUsecase,
    DeactiveDietUsecase,
    {
      provide: DietRepository,
      useClass: PrismaDietRepository,
    },
    {
      provide: DietPreferenceRepository,
      useClass: PrismaDietPreferencesRepository,
    },
  ],
  exports: [DietRepository, DietPreferenceRepository],
})
export class DietModule {}
