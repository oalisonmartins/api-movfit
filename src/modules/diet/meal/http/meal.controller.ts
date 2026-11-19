import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Post, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { AddMealRecipeUseCase } from "../application/use-cases/add-meal-recipe.use-case"
import { RemoveMealRecipeUseCase } from "../application/use-cases/remove-meal-recipe.use-case"
import {
  AddMealRecipeRequestDto,
  AddMealRecipeRequestParamDto,
  AddMealRecipeResponseDto,
} from "./dtos/add-meal-recipe.dto"
import { RemoveMealRecipeRequestParamDto } from "./dtos/remove-meal-recipe.dto"
import { MealRecipePresenter } from "./presenters/meal-recipe.presenter"

@Controller()
export class MealController {
  constructor(
    private readonly addMealRecipeUseCase: AddMealRecipeUseCase,
    private readonly removeMealRecipeUseCase: RemoveMealRecipeUseCase,
  ) {}

  @ApiCreatedResponse({ type: AddMealRecipeResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Post("meals/me/:mealId/recipes")
  async addRecipe(
    @Param() addMealRecipeParamDto: AddMealRecipeRequestParamDto,
    @Body() addMealRecipeDto: AddMealRecipeRequestDto,
  ) {
    const mealRecipe = await this.addMealRecipeUseCase.execute({
      mealId: addMealRecipeParamDto.mealId,
      ...addMealRecipeDto,
    })
    return { mealRecipe: MealRecipePresenter.toHttp(mealRecipe) }
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Delete("meals/me/:mealId/recipes/:recipeId")
  async removeRecipe(@Param() removeMealRecipeDto: RemoveMealRecipeRequestParamDto) {
    await this.removeMealRecipeUseCase.execute(removeMealRecipeDto)
  }
}
