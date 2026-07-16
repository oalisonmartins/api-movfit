import { Body, Controller, Get, Post, Query, UseInterceptors } from "@nestjs/common";
import { Timezone } from "src/modules/hydration/hydration-log/http/decorators/timezone.decorator";
import { TimezoneInterceptor } from "src/modules/hydration/hydration-log/http/interceptors/timezone.interceptor";
import { AddNutritionEntryUsecase } from "src/modules/nutrition/nutrition-entry/application/usecases/add-nutrition-entry.usecase";
import { AddNutritionEntryRequestDto } from "src/modules/nutrition/nutrition-entry/http/dtos/add-nutrition-entry.dto";

import { GetNutritionEntriesUsecase } from "../application/usecases/get-nutrition-entries.usecase";
import { GetNutritionEntriesRequestDto } from "./dtos/get-nutrition-entries.dto";

@Controller("nutritions/entries")
export class NutritionEntryController {
  constructor(
    private readonly addNutritionEntryUsecase: AddNutritionEntryUsecase,
    private readonly getNutritionEntriesUsecase: GetNutritionEntriesUsecase
  ) {}

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Post()
  addNutritionEntry(@Body() addNutritionEntryDto: AddNutritionEntryRequestDto) {
    return this.addNutritionEntryUsecase.execute(addNutritionEntryDto);
  }

  @Get()
  getNutritionEntries(@Query() getNutritionEntriesDto: GetNutritionEntriesRequestDto) {
    return this.getNutritionEntriesUsecase.execute(getNutritionEntriesDto.from, getNutritionEntriesDto.to);
  }
}
