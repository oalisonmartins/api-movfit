import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { GetDietPreferencesUseCase } from "src/modules/diet/preferences/application/use-cases/get-diet-preferences.use-case";
import { UpdateDietPreferencesUseCase } from "src/modules/diet/preferences/application/use-cases/update-diet-preferences.use-case";
import { DietPreferencesController } from "src/modules/diet/preferences/http/diet-preferences.controller";
import { DietModule } from "../diet.module";

@Module({
  imports: [DietModule],
  controllers: [DietPreferencesController],
  providers: [UpdateDietPreferencesUseCase, GetDietPreferencesUseCase, RequestContextService],
})
export class DietPreferencesModule {}
