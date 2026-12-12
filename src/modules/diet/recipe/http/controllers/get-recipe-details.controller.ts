import { Controller, Get, HttpCode, HttpStatus, Param, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetRecipeUseCase } from "../../application/use-cases/get-recipe.use-case"
import { GET_RECIPE_DETAILS_ERRORS } from "../constants/get-recipe-details.constant"
import { GetRecipeRequestParamDto, GetRecipeResponseDto } from "../dtos/get-recipe.dto"
import { RecipePresenter } from "../presenters/recipe.presenter"

@ApiTags("Recipes")
@Controller("/recipes")
export class GetRecipeDetailsController {
  constructor(private readonly getRecipeUseCase: GetRecipeUseCase) {}

  @ApiErrorResponses(GET_RECIPE_DETAILS_ERRORS)
  @ApiOkResponse({ type: GetRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Get("/me/:recipeId")
  async handle(@Param() params: GetRecipeRequestParamDto) {
    const { recipe, unitSystem } = await this.getRecipeUseCase.execute(params)
    return RecipePresenter.toHttp({ recipe, unitSystem })
  }
}
