import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger/dist";
import { Throttle } from "@nestjs/throttler/dist";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { OnboardingGuard } from "src/common/guards/onboarding.guard";
import type { SaveFoodUsecase } from "src/modules/food/application/usecases/save-food.usecase";
import type { SearchFoodsUsecase } from "src/modules/food/application/usecases/search-foods.usecase";
import {
  type SaveFoodRequestDto,
  SaveFoodResponseDto,
} from "src/modules/food/http/dtos/save-food.dto";
import {
  type SearchFoodsRequestDto,
  SearchFoodsResponseDto,
} from "src/modules/food/http/dtos/search-foods.dto";

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller("foods")
export class FoodController {
  constructor(
    private readonly searchFoodsUsecase: SearchFoodsUsecase,
    private readonly saveFoodUsecase: SaveFoodUsecase
  ) {}

  @ApiOkResponse({ type: SearchFoodsResponseDto })
  @Get()
  searchFoods(@Query() searchFoodsDto: SearchFoodsRequestDto) {
    return this.searchFoodsUsecase.execute({
      isRecipe: searchFoodsDto.isRecipe,
      limit: searchFoodsDto.limit ?? 10,
      offset: searchFoodsDto.offset ?? 0,
    });
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: SaveFoodResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  saveFood(@Body() saveFoodDto: SaveFoodRequestDto) {
    return this.saveFoodUsecase.execute(saveFoodDto);
  }
}
