import { Module } from "@nestjs/common"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietModule } from "../diet.module"
import { CreateDietPreferenceUseCase } from "./application/use-cases/create-diet-preference.use-case"
import { GetDietPreferenceDetailsUseCase } from "./application/use-cases/get-diet-preference-details.use-case"
import { UpdateDietPreferenceUseCase } from "./application/use-cases/update-diet-preference.use-case"
import { CreateDietPreferenceController } from "./http/controllers/create-diet-preference.controller"
import { GetDietPreferenceDetailsController } from "./http/controllers/get-diet-preference-details.controller"
import { UpdateDietPreferenceController } from "./http/controllers/update-diet-preference.controller"

@Module({
  imports: [DietModule],
  controllers: [CreateDietPreferenceController, GetDietPreferenceDetailsController, UpdateDietPreferenceController],
  providers: [
    CreateDietPreferenceUseCase,
    UpdateDietPreferenceUseCase,
    GetDietPreferenceDetailsUseCase,
    RequestContextService,
  ],
})
export class DietPreferenceModule {}
