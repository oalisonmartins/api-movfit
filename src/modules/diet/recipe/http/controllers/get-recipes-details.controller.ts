import { Controller, Get, HttpCode, HttpStatus, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { GetRecipesUseCase } from "../../application/use-cases/get-recipes.use-case"
import { GET_RECIPES_DETAILS_ERRORS } from "../constants/get-recipes-details.constant"
import { GetRecipesRequestQueryDto, GetRecipesResponseDto } from "../dtos/get-recipes.dto"
import { RecipesPresenter } from "../presenters/recipes.presenter"

@ApiTags("Recipes")
@Controller("/recipes")
export class GetRecipesDetailsController {
  constructor(private readonly getRecipesUseCase: GetRecipesUseCase) {}

  @ApiErrorResponses(GET_RECIPES_DETAILS_ERRORS)
  @ApiOkResponse({ type: GetRecipesResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Get("/me")
  async handle(@Query() query: GetRecipesRequestQueryDto) {
    const { recipes, pagination, unitSystem } = await this.getRecipesUseCase.execute(query)
    return RecipesPresenter.toHttp({ recipes, pagination, unitSystem })
  }
}
