import { Body, Controller, Post, UseInterceptors } from "@nestjs/common";
import { Timezone } from "src/modules/hydration/hydration-log/http/decorators/timezone.decorator";
import { TimezoneInterceptor } from "src/modules/hydration/hydration-log/http/interceptors/timezone.interceptor";
import { AddNutritionEntryUsecase } from "src/modules/nutrition/nutrition-entry/application/usecases/add-nutrition-entry.usecase";
import { AddNutritionEntryRequestDto } from "src/modules/nutrition/nutrition-entry/http/dtos/add-nutrition-entry.dto";

@Controller("nutritions/entries")
export class NutritionEntryController {
  constructor(private readonly addNutritionEntryUsecase: AddNutritionEntryUsecase) {}

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Post()
  addNutritionEntry(@Body() addNutritionEntryDto: AddNutritionEntryRequestDto) {
    return this.addNutritionEntryUsecase.execute(addNutritionEntryDto);
  }
}
