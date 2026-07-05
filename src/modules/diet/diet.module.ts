import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { CreateDietUsecase } from "src/modules/diet/application/usecases/create-diet.usecase";
import { DeactiveDietUsecase } from "src/modules/diet/application/usecases/deactive-diet.usecase";
import { DeleteDietUsecase } from "src/modules/diet/application/usecases/delete-diet.usecase";
import { GetDietsUsecase } from "src/modules/diet/application/usecases/get-diets.usecase";
import { GetMacrosUsecase } from "src/modules/diet/application/usecases/get-macros.usecase";
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository";
import { DietController } from "src/modules/diet/http/diet.controller";
import { PrismaDietRepository } from "src/modules/diet/infrastructure/repositories/prisma-diet.repository";
import { MealModule } from "src/modules/diet/meal/meal.module";
import { DietPreferencesModule } from "src/modules/diet/preferences/diet-preferences.module";
import { FoodModule } from "src/modules/food/food.module";
import { ProfileModule } from "src/modules/profile/profile.module";
import { WorkoutPreferenceModule } from "src/modules/workout/preference/workout-preference.module";
import { DietPreferenceRepository } from "./preferences/domain/repositories/diet-preferences.repository";
import { PrismaDietPreferencesRepository } from "./preferences/infrastructure/repositories/prisma-diet-preferences.repository";

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutPreferenceModule, MealModule, FoodModule],
  controllers: [DietController],
  providers: [
    RequestContextService,
    GetDietsUsecase,
    CreateDietUsecase,
    DeleteDietUsecase,
    GetMacrosUsecase,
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
