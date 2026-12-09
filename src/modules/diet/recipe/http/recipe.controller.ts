import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseInterceptors,
} from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ArchiveRecipeUseCase } from "../application/use-cases/archive-recipe.use-case"
import { CreateRecipeUseCase } from "../application/use-cases/create-recipe.use-case"
import { DeleteRecipeUseCase } from "../application/use-cases/delete-recipe.use-case"
import { GetRecipeUseCase } from "../application/use-cases/get-recipe.use-case"
import { GetRecipesUseCase } from "../application/use-cases/get-recipes.use-case"
import { UnarchiveRecipeUseCase } from "../application/use-cases/unarchive-recipe.use-case"
import { UpdateRecipeUseCase } from "../application/use-cases/update-recipe.use-case"
import { ArchiveRecipeRequestParamDto } from "./dtos/archive-recipe.dto"
import { CreateRecipeRequestDto, CreateRecipeResponseDto } from "./dtos/create-recipe.dto"
import { DeleteRecipeRequestParamDto } from "./dtos/delete-recipe.dto"
import { GetRecipeRequestParamDto, GetRecipeResponseDto } from "./dtos/get-recipe.dto"
import { GetRecipesRequestQueryDto, GetRecipesResponseDto } from "./dtos/get-recipes.dto"
import { UnarchiveRecipeRequestParamDto } from "./dtos/unarchive-recipe.dto"
import { UpdateRecipeRequestDto, UpdateRecipeRequestParamDto, UpdateRecipeResponseDto } from "./dtos/update-recipe.dto"
import { RecipePresenter } from "./presenters/recipe.presenter"

@Controller()
export class RecipeController {
  constructor(
    private readonly createRecipeUseCase: CreateRecipeUseCase,
    private readonly getRecipesUseCase: GetRecipesUseCase,
    private readonly getRecipeUseCase: GetRecipeUseCase,
    private readonly updateRecipeUseCase: UpdateRecipeUseCase,
    private readonly archiveRecipeUseCase: ArchiveRecipeUseCase,
    private readonly unarchiveRecipeUseCase: UnarchiveRecipeUseCase,
    private readonly deleteRecipeUseCase: DeleteRecipeUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiCreatedResponse({ type: CreateRecipeResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "UPLOADED_IMAGE_NOT_OWNED"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND"],
    409: ["DUPLICATED_FOOD_INTO_RECIPE"],
  })
  @Post("recipes")
  async create(@Body() createRecipeDto: CreateRecipeRequestDto) {
    const createdRecipe = await this.createRecipeUseCase.execute(createRecipeDto)
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, recipe: RecipePresenter.toHttp(createdRecipe, unitSystem) }
  }

  @ApiOkResponse({ type: GetRecipesResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("recipes/me")
  async getAll(@Query() getRecipesDto: GetRecipesRequestQueryDto) {
    const { items, pagination } = await this.getRecipesUseCase.execute(getRecipesDto)
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, recipes: items.map(recipe => RecipePresenter.toHttp(recipe, unitSystem)), pagination }
  }

  @ApiOkResponse({ type: GetRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["RECIPE_NOT_FOUND"] })
  @Get("recipes/me/:recipeId")
  async getOne(@Param() getRecipeDto: GetRecipeRequestParamDto) {
    const recipe = await this.getRecipeUseCase.execute(getRecipeDto)
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, recipe: RecipePresenter.toHttp(recipe, unitSystem) }
  }

  @ApiOkResponse({ type: UpdateRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "UPLOADED_IMAGE_NOT_OWNED"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND", "RECIPE_NOT_FOUND"],
    409: ["DUPLICATED_FOOD_INTO_RECIPE"],
  })
  @Patch("recipes/me/:recipeId")
  async update(
    @Param() updateRecipeParamDto: UpdateRecipeRequestParamDto,
    @Body() updateRecipeDto: UpdateRecipeRequestDto,
  ) {
    const updatedRecipe = await this.updateRecipeUseCase.execute({
      recipeId: updateRecipeParamDto.recipeId,
      ...updateRecipeDto,
    })
    const unitSystem = this.requestContext.getUnitSystem()

    return { unitSystem, recipe: RecipePresenter.toHttp(updatedRecipe, unitSystem) }
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["RECIPE_NOT_FOUND"] })
  @Put("recipes/me/:recipeId/archival")
  async archive(@Param() archiveRecipeDto: ArchiveRecipeRequestParamDto) {
    await this.archiveRecipeUseCase.execute(archiveRecipeDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"], 404: ["RECIPE_NOT_FOUND"] })
  @Delete("recipes/me/:recipeId/archival")
  async unarchive(@Param() unarchiveRecipeDto: UnarchiveRecipeRequestParamDto) {
    await this.unarchiveRecipeUseCase.execute(unarchiveRecipeDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({
    400: ["HTTP_ERROR"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["RECIPE_NOT_FOUND"],
    409: ["RECIPE_IN_USE"],
  })
  @Delete("recipes/me/:recipeId")
  async delete(@Param() deleteRecipeDto: DeleteRecipeRequestParamDto) {
    await this.deleteRecipeUseCase.execute(deleteRecipeDto)
  }
}
