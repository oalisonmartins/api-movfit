import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { GetDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/usecases/get-diet-preference.usecase"
import { UpdateDietPreferenceUseCase } from "src/modules/diet/diet-preference/application/usecases/update-diet-preference.usecase"
import { DietPreferencesController } from "src/modules/diet/diet-preference/http/diet-preferences.controller"

import { DietModule } from "../diet.module"
import { CreateDietPreferenceUseCase } from "./application/usecases/create-diet-preference.usecase"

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
