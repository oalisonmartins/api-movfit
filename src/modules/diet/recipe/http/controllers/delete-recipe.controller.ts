import { Controller, Delete, HttpCode, HttpStatus, Param, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteRecipeUseCase } from "../../application/use-cases/delete-recipe.use-case"
import { DELETE_RECIPE_ERRORS } from "../constants/delete-recipe.constant"
import { DeleteRecipeRequestParamDto } from "../dtos/delete-recipe.dto"

@ApiTags("Recipes")
@Controller("/recipes")
export class DeleteRecipeController {
  constructor(private readonly deleteRecipeUseCase: DeleteRecipeUseCase) {}

  @ApiErrorResponses(DELETE_RECIPE_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Delete("/me/:recipeId")
  async handle(@Param() params: DeleteRecipeRequestParamDto) {
    await this.deleteRecipeUseCase.execute(params)
  }
}
