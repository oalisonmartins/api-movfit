import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { FoodPresenter } from "src/modules/food/http/presenters/food.presenter"
import { AddNutritionEntryUseCase } from "src/modules/nutrition/nutrition-entry/application/use-cases/add-nutrition-entry.use-case"
import {
  AddNutritionEntryRequestDto,
  AddNutritionEntryResponseDto,
} from "src/modules/nutrition/nutrition-entry/http/dtos/add-nutrition-entry.dto"
import { GetNutritionEntriesUseCase } from "../application/use-cases/get-nutrition-entries.use-case"
import { GetNutritionEntriesRequestDto } from "./dtos/get-nutrition-entries.dto"
import { NutritionEntryPresenter } from "./presenters/nutrition-entry.presenter"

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
  @ApiCreatedResponse({ type: AddNutritionEntryResponseDto })
  @ApiErrorResponses({
    400: ["HTTP_ERROR"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["DIET_MEAL_NOT_FOUND", "DIET_NOT_FOUND", "FOOD_NOT_FOUND"],
  })
  @Post("nutrition-entries/me")
  async addNutritionEntry(@Body() addNutritionEntryRequestDto: AddNutritionEntryRequestDto) {
    const { nutritionEntry } = await this.addNutritionEntryUseCase.execute(addNutritionEntryRequestDto)

    return {
      nutritionEntry: NutritionEntryPresenter.toHttp({
        nutritionEntry,
        nutritionEntryFood: FoodPresenter.toHttp({ food: nutritionEntry.food }),
      }),
    }
  }

  @RequireTimezone()
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_DATE_RANGE"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("nutrition-entries/me")
  getNutritionEntries(@Query() getNutritionEntriesRequestDto: GetNutritionEntriesRequestDto) {
    return this.getNutritionEntriesUseCase.execute({
      from: getNutritionEntriesRequestDto.from,
      to: getNutritionEntriesRequestDto.to,
    })
  }
}
