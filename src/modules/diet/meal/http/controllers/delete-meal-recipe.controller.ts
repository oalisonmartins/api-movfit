import { Controller, Delete, HttpCode, HttpStatus, Param, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteMealRecipeUseCase } from "../../application/use-cases/delete-meal-recipe.use-case"
import { DELETE_MEAL_RECIPE_ERRORS } from "../constants/delete-meal-recipe.constant"
import { DeleteMealRecipeRequestParamDto } from "../dtos/delete-meal-recipe.dto"

@ApiTags("Meals")
@Controller("/meals")
export class DeleteMealRecipeController {
  constructor(private readonly deleteMealRecipeUseCase: DeleteMealRecipeUseCase) {}

  @ApiErrorResponses(DELETE_MEAL_RECIPE_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Delete("/me/:mealId/recipes/:recipeId")
  async handle(@Param() params: DeleteMealRecipeRequestParamDto) {
    await this.deleteMealRecipeUseCase.execute(params)
  }
}
