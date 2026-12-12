import { Body, Controller, HttpCode, HttpStatus, Post, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateRecipeUseCase } from "../../application/use-cases/create-recipe.use-case"
import { CREATE_RECIPE_ERRORS } from "../constants/create-recipe.constant"
import { CreateRecipeRequestDto, CreateRecipeResponseDto } from "../dtos/create-recipe.dto"
import { RecipePresenter } from "../presenters/recipe.presenter"

@ApiTags("Recipes")
@Controller("/recipes")
export class CreateRecipeController {
  constructor(private readonly createRecipeUseCase: CreateRecipeUseCase) {}

  @ApiErrorResponses(CREATE_RECIPE_ERRORS)
  @ApiCreatedResponse({ type: CreateRecipeResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @Post()
  async handle(@Body() body: CreateRecipeRequestDto) {
    const { recipe, unitSystem } = await this.createRecipeUseCase.execute(body)
    return RecipePresenter.toHttp({ recipe, unitSystem })
  }
}
