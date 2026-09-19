import { Body, Controller, Get, Param, Patch, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireTimezoneInterceptor } from "src/http/interceptors/require-timezone.interceptor"
import { CreateHydrationEntryUseCase } from "src/modules/hydration/hydration-entry/application/use-cases/create-hydration-entry.use-case"
import {
  CreateHydrationEntryRequestDto,
  CreateHydrationEntryResponseDto,
} from "src/modules/hydration/hydration-entry/http/dtos/create-hydration-entry.dto"
import { GetHydrationEntriesHistoryUseCase } from "../application/use-cases/get-hydration-entries-history.use-case"
import { UpdateHydrationEntryUseCase } from "../application/use-cases/update-hydration-entry.use-case"
import {
  GetHydrationEntriesHistoryRequestDto,
  GetHydrationEntriesHistoryResponseDto,
} from "./dtos/get-hydration-entries-history.dto"
import { UpdateHydrationEntryParamsDto, UpdateHydrationEntryRequestDto } from "./dtos/update-hydration-entry.dto"

@Controller()
export class HydrationEntryController {
  constructor(
    private readonly createHydrationEntryUseCase: CreateHydrationEntryUseCase,
    private readonly updateHydrationEntryUseCase: UpdateHydrationEntryUseCase,
    private readonly getHydrationEntriesHistoryUseCase: GetHydrationEntriesHistoryUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateHydrationEntryResponseDto })
  @RequireTimezone()
  @UseInterceptors(RequireTimezoneInterceptor)
  @Post("me/hydration-entries")
  createHydrationEntry(@Body() createHydrationEntryRequestDto: CreateHydrationEntryRequestDto) {
    return this.createHydrationEntryUseCase.execute({
      amountInMl: createHydrationEntryRequestDto.amountInMl,
      consumedAt: createHydrationEntryRequestDto.consumedAt,
    })
  }

  @ApiCreatedResponse({})
  @RequireTimezone()
  @UseInterceptors(RequireTimezoneInterceptor)
  @Patch("me/hydration-entries/:hydrationLogId/:hydrationEntryId")
  updateHydrationEntry(
    @Body() updateHydrationEntryRequestDto: UpdateHydrationEntryRequestDto,
    @Param() updateHydrationEntryParamsDto: UpdateHydrationEntryParamsDto,
  ) {
    return this.updateHydrationEntryUseCase.execute({
      hydrationEntryId: updateHydrationEntryParamsDto.hydrationEntryId,
      hydrationLogId: updateHydrationEntryParamsDto.hydrationLogId,
      amountInMl: updateHydrationEntryRequestDto.amountInMl,
      consumedAt: updateHydrationEntryRequestDto.consumedAt,
    })
  }

  @ApiOkResponse({ type: GetHydrationEntriesHistoryResponseDto })
  @Get("me/hydration-entries/recent")
  getHydrationEntriesHistory(@Query() getHydrationEntriesHistoryRequestDto: GetHydrationEntriesHistoryRequestDto) {
    return this.getHydrationEntriesHistoryUseCase.execute({
      from: getHydrationEntriesHistoryRequestDto.from,
      to: getHydrationEntriesHistoryRequestDto.to,
    })
  }
}
