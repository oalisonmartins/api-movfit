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
  Query,
  UseInterceptors,
} from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { RequireLanguageInterceptor } from "src/http/interceptors/require-language.interceptor"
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
  ) {}

  @ApiCreatedResponse({ type: CreateRecipeResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @RequireLanguage()
  @UseInterceptors(RequireLanguageInterceptor)
  @Post("recipes")
  async create(@Body() createRecipeDto: CreateRecipeRequestDto) {
    const createdRecipe = await this.createRecipeUseCase.execute(createRecipeDto)
    return { recipe: RecipePresenter.toHttp(createdRecipe) }
  }

  @ApiOkResponse({ type: GetRecipesResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("recipes/me")
  async getAll(@Query() getRecipesDto: GetRecipesRequestQueryDto) {
    const recipes = await this.getRecipesUseCase.execute(getRecipesDto)
    return { recipes: recipes.map(RecipePresenter.toHttp) }
  }

  @ApiOkResponse({ type: GetRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get("recipes/me/:recipeId")
  async getOne(@Param() getRecipeDto: GetRecipeRequestParamDto) {
    const recipe = await this.getRecipeUseCase.execute(getRecipeDto)
    return { recipe: RecipePresenter.toHttp(recipe) }
  }

  @ApiOkResponse({ type: UpdateRecipeResponseDto })
  @HttpCode(HttpStatus.OK)
  @RequireLanguage()
  @UseInterceptors(RequireLanguageInterceptor)
  @Patch("recipes/me/:recipeId")
  async update(
    @Param() updateRecipeParamDto: UpdateRecipeRequestParamDto,
    @Body() updateRecipeDto: UpdateRecipeRequestDto,
  ) {
    const updatedRecipe = await this.updateRecipeUseCase.execute({
      recipeId: updateRecipeParamDto.recipeId,
      ...updateRecipeDto,
    })
    return { recipe: RecipePresenter.toHttp(updatedRecipe) }
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("recipes/me/:recipeId/archive")
  async archive(@Param() archiveRecipeDto: ArchiveRecipeRequestParamDto) {
    await this.archiveRecipeUseCase.execute(archiveRecipeDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Patch("recipes/me/:recipeId/unarchive")
  async unarchive(@Param() unarchiveRecipeDto: UnarchiveRecipeRequestParamDto) {
    await this.unarchiveRecipeUseCase.execute(unarchiveRecipeDto)
  }

  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("recipes/me/:recipeId")
  async delete(@Param() deleteRecipeDto: DeleteRecipeRequestParamDto) {
    await this.deleteRecipeUseCase.execute(deleteRecipeDto)
  }
}
