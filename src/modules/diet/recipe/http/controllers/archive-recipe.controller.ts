import { Controller, HttpCode, HttpStatus, Param, Patch, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { ArchiveRecipeUseCase } from "../../application/use-cases/archive-recipe.use-case"
import { ARCHIVE_RECIPE_ERRORS } from "../constants/archive-recipe.constant"
import { ArchiveRecipeRequestParamDto } from "../dtos/archive-recipe.dto"

@ApiTags("Recipes")
@Controller("/recipes")
export class ArchiveRecipeController {
  constructor(private readonly archiveRecipeUseCase: ArchiveRecipeUseCase) {}

  @ApiErrorResponses(ARCHIVE_RECIPE_ERRORS)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @Patch("/me/:recipeId/archive")
  async handle(@Param() params: ArchiveRecipeRequestParamDto) {
    await this.archiveRecipeUseCase.execute(params)
  }
}
