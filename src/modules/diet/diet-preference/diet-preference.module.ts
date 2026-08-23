import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/use-cases/get-diet-preference.use-case"
import { UpdateDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/use-cases/update-diet-preference.use-case"
import { DietPreferencesController } from "src/modules/diet/diet-preference/http/diet-preferences.controller"
import { DietModule } from "../diet.module"
import { CreateDietPreferenceUseCase } from "./application/use-cases/create-diet-preference.use-case"

@Module({
  imports: [DietModule],
  controllers: [DietPreferencesController],
  providers: [
    CreateDietPreferenceUseCase,
    UpdateDietPreferenceUseCase,
    GetDietPreferenceUseCase,
    RequestContextService,
  ],
})
export class DietPreferenceModule {}
