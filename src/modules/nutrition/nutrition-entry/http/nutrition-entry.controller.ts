import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseInterceptors } from "@nestjs/common"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { AddNutritionEntryUseCase } from "src/modules/nutrition/nutrition-entry/application/use-cases/add-nutrition-entry.use-case"
import { AddNutritionEntryRequestDto } from "src/modules/nutrition/nutrition-entry/http/dtos/add-nutrition-entry.dto"
import { GetNutritionEntriesUseCase } from "../application/use-cases/get-nutrition-entries.use-case"
import { GetNutritionEntriesRequestDto } from "./dtos/get-nutrition-entries.dto"

@Controller()
export class NutritionEntryController {
  constructor(
    private readonly addNutritionEntryUseCase: AddNutritionEntryUseCase,
    private readonly getNutritionEntriesUseCase: GetNutritionEntriesUseCase,
  ) {}

  @RequireTimezone()
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @HttpCode(HttpStatus.CREATED)
  @Post("nutrition-entries/me")
  addNutritionEntry(@Body() addNutritionEntryRequestDto: AddNutritionEntryRequestDto) {
    return this.addNutritionEntryUseCase.execute(addNutritionEntryRequestDto)
  }

  @RequireTimezone()
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @HttpCode(HttpStatus.OK)
  @Get("nutrition-entries/me")
  getNutritionEntries(@Query() getNutritionEntriesRequestDto: GetNutritionEntriesRequestDto) {
    return this.getNutritionEntriesUseCase.execute({
      from: getNutritionEntriesRequestDto.from,
      to: getNutritionEntriesRequestDto.to,
    })
  }
}
