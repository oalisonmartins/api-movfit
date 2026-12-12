import { Controller, HttpCode, HttpStatus, Param, Patch, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UnarchiveRecipeUseCase } from "../../application/use-cases/unarchive-recipe.use-case"
import { UNARCHIVE_RECIPE_ERRORS } from "../constants/unarchive-recipe.constant"
import { UnarchiveRecipeRequestParamDto } from "../dtos/unarchive-recipe.dto"

@ApiTags("Recipes")
@Controller("/recipes")
export class UnarchiveRecipeController {
  constructor(private readonly unarchiveRecipeUseCase: UnarchiveRecipeUseCase) {}

  @ApiErrorResponses(UNARCHIVE_RECIPE_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Patch("/me/:recipeId/unarchive")
  async handle(@Param() params: UnarchiveRecipeRequestParamDto) {
    await this.unarchiveRecipeUseCase.execute(params)
  }
}
