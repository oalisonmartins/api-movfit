import { Body, Controller, HttpCode, HttpStatus, Param, Patch, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UpdateRecipeUseCase } from "../../application/use-cases/update-recipe.use-case"
import { UPDATE_RECIPE_ERRORS } from "../constants/update-recipe.constant"
import { UpdateRecipeRequestDto, UpdateRecipeRequestParamDto, UpdateRecipeResponseDto } from "../dtos/update-recipe.dto"
import { RecipePresenter } from "../presenters/recipe.presenter"

@ApiTags("Recipes")
@Controller("/recipes")
export class UpdateRecipeController {
  constructor(private readonly updateRecipeUseCase: UpdateRecipeUseCase) {}

  @ApiErrorResponses(UPDATE_RECIPE_ERRORS)
  @ApiOkResponse({ type: UpdateRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Patch("/me/:recipeId")
  async handle(@Param() params: UpdateRecipeRequestParamDto, @Body() body: UpdateRecipeRequestDto) {
    const { recipe, unitSystem } = await this.updateRecipeUseCase.execute({ ...params, ...body })
    return RecipePresenter.toHttp({ recipe, unitSystem })
  }
}
