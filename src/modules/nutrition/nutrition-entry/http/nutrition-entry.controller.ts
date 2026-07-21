import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseInterceptors } from "@nestjs/common"
import { RequireTimezone } from "src/modules/hydration/hydration-log/http/decorators/require-timezone.decorator"
import { RequireTimezoneInterceptor } from "src/modules/hydration/hydration-log/http/interceptors/require-timezone.interceptor"
import { AddNutritionEntryUsecase } from "src/modules/nutrition/nutrition-entry/application/usecases/add-nutrition-entry.usecase"
import { AddNutritionEntryRequestDto } from "src/modules/nutrition/nutrition-entry/http/dtos/add-nutrition-entry.dto"
import { GetNutritionEntriesUsecase } from "../application/usecases/get-nutrition-entries.usecase"
import { GetNutritionEntriesRequestDto } from "./dtos/get-nutrition-entries.dto"

@Controller("nutrition-entries")
export class NutritionEntryController {
  constructor(
    private readonly addNutritionEntryUsecase: AddNutritionEntryUsecase,
    private readonly getNutritionEntriesUsecase: GetNutritionEntriesUsecase,
  ) {}

  @RequireTimezone()
  @UseInterceptors(RequireTimezoneInterceptor)
  @HttpCode(HttpStatus.CREATED)
  @Post()
  addNutritionEntry(@Body() addNutritionEntryDto: AddNutritionEntryRequestDto) {
    return this.addNutritionEntryUsecase.execute(addNutritionEntryDto)
  }

  @HttpCode(HttpStatus.OK)
  @Get()
  getNutritionEntries(@Query() getNutritionEntriesDto: GetNutritionEntriesRequestDto) {
    return this.getNutritionEntriesUsecase.execute(getNutritionEntriesDto.from, getNutritionEntriesDto.to)
  }
}
