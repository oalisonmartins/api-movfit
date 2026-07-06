import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { GetDietPreferencesUseCase } from "src/modules/diet/preference/application/usecases/get-diet-preferences.usecase";
import { UpdateDietPreferencesUsecase } from "src/modules/diet/preference/application/usecases/update-diet-preferences.usecase";
import { UpdateDietPreferenceRequestDto } from "src/modules/diet/preference/http/dtos/update-diet-preference.dto";

import { GetDietPreferenceResponseDto } from "./dtos/get-diet-preference.dto";

@UseGuards(JwtAuthGuard)
@Controller("diets/preferences")
export class DietPreferencesController {
  constructor(
    private readonly updateDietPreferencesUsecase: UpdateDietPreferencesUsecase,
    private readonly getDietPreferencesUseCase: GetDietPreferencesUseCase
  ) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Patch()
  updateDietsPreference(@Body() updateDietPreferenceDto: UpdateDietPreferenceRequestDto) {
    return this.updateDietPreferencesUsecase.execute(updateDietPreferenceDto);
  }

  @ApiOkResponse({ type: GetDietPreferenceResponseDto })
  @Get()
  getDietPreference() {
    return this.getDietPreferencesUseCase.execute();
  }
}
