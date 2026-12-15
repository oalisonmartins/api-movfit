import { Controller, Get, HttpCode, HttpStatus, Query, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireLanguage } from "src/http/decorators/require-language.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { ListFoodsUseCase } from "../../application/use-cases/list-foods.use-case"
import { LIST_FOODS_API_OPERATION, LIST_FOODS_ERRORS } from "../constants/list-foods.constant"
import { ListFoodsRequestQueryDto, ListFoodsResponseDto } from "../dtos/list-foods.dto"
import { FoodsPresenter } from "../presenters/foods.presenter"

@ApiTags("Foods")
@Controller("/foods")
export class ListFoodsController {
  constructor(private readonly listFoodsUseCase: ListFoodsUseCase) {}

  @ApiErrorResponses(LIST_FOODS_ERRORS)
  @ApiOperation(LIST_FOODS_API_OPERATION)
  @RequireLanguage()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: ListFoodsResponseDto })
  @HttpCode(HttpStatus.OK)
  @Get()
  async handle(@Query() query: ListFoodsRequestQueryDto) {
    const { foods } = await this.listFoodsUseCase.execute(query)
    return FoodsPresenter.toHttp({ foods })
  }
}
