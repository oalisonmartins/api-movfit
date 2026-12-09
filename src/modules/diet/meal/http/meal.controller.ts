import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Post, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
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
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND", "MEAL_NOT_FOUND", "RECIPE_NOT_FOUND"],
    409: ["ARCHIVED_RECIPE", "DUPLICATED_FOOD_INTO_RECIPE", "DUPLICATED_RECIPE_INTO_MEAL"],
  })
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
  @ApiErrorResponses({
    400: ["EMPTY_MEAL", "HTTP_ERROR"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["MEAL_NOT_FOUND", "MEAL_RECIPE_NOT_FOUND"],
  })
  @Delete("meals/me/:mealId/recipes/:recipeId")
  async removeRecipe(@Param() removeMealRecipeDto: RemoveMealRecipeRequestParamDto) {
    await this.removeMealRecipeUseCase.execute(removeMealRecipeDto)
  }
}
