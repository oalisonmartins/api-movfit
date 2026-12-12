import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateMealRecipeUseCase } from "../../application/use-cases/create-meal-recipe.use-case"
import { CREATE_MEAL_RECIPE_ERRORS } from "../constants/create-meal-recipe.constant"
import {
  CreateMealRecipeRequestDto,
  CreateMealRecipeRequestParamDto,
  CreateMealRecipeResponseDto,
} from "../dtos/create-meal-recipe.dto"
import { MealRecipePresenter } from "../presenters/meal-recipe.presenter"

@ApiTags("Meals")
@Controller("/meals")
export class CreateMealRecipeController {
  constructor(private readonly createMealRecipeUseCase: CreateMealRecipeUseCase) {}

  @ApiErrorResponses(CREATE_MEAL_RECIPE_ERRORS)
  @ApiCreatedResponse({ type: CreateMealRecipeResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Post("/me/:mealId/recipes")
  async handle(@Param() params: CreateMealRecipeRequestParamDto, @Body() body: CreateMealRecipeRequestDto) {
    const { mealRecipe } = await this.createMealRecipeUseCase.execute({ ...params, ...body })
    return MealRecipePresenter.toHttp({ mealRecipe })
  }
}
