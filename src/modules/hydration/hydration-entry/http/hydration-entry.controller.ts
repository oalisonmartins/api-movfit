import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from "@nestjs/common"
import { ApiCreatedResponse } from "@nestjs/swagger"
import { CreateHydrationEntryUseCase } from "src/modules/hydration/hydration-entry/application/usecases/create-hydration-entry.usecase"
import {
  CreateHydrationEntryRequestDto,
  CreateHydrationEntryResponseDto,
} from "src/modules/hydration/hydration-entry/http/dtos/create-hydration-entry.dto"
import { GetHydrationEntriesHistoryUseCase } from "../application/usecases/get-hydration-entries-history.usecase"
import { UpdateHydrationEntryUseCase } from "../application/usecases/update-hydration-entry.usecase"
import { GetHydrationEntriesHistoryRequestDto } from "./dtos/get-hydration-entries-history.dto"
import { UpdateHydrationEntryParamsDto, UpdateHydrationEntryRequestDto } from "./dtos/update-hydration-entry.dto"

@Controller()
export class HydrationEntryController {
  constructor(
    private readonly createHydrationEntryUseCase: CreateHydrationEntryUseCase,
    private readonly updateHydrationEntryUseCase: UpdateHydrationEntryUseCase,
    private readonly getHydrationEntriesHistoryUseCase: GetHydrationEntriesHistoryUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateHydrationEntryResponseDto })
  @HttpCode(HttpStatus.CREATED)
  @Post("me/hydration-entries")
  createHydrationEntry(@Body() createHydrationEntryDto: CreateHydrationEntryRequestDto) {
    return this.createHydrationEntryUseCase.execute({
      amountConsumedInMl: createHydrationEntryDto.amountConsumedInMl,
      dateOfConsumption: createHydrationEntryDto.dateOfConsumption,
    })
  }

  @HttpCode(HttpStatus.CREATED)
  @Patch("me/hydration-entries/:hydrationLogId/:hydrationEntryId")
  updateHydrationEntry(
    @Body() updateHydrationEntryDto: UpdateHydrationEntryRequestDto,
    @Param() params: UpdateHydrationEntryParamsDto,
  ) {
    return this.updateHydrationEntryUseCase.execute({
      hydrationEntryId: params.hydrationEntryId,
      hydrationLogId: params.hydrationLogId,
      amountConsumedInMl: updateHydrationEntryDto.amountConsumedInMl,
      dateOfConsumption: updateHydrationEntryDto.dateOfConsumption,
    })
  }

  @HttpCode(HttpStatus.OK)
  @Get("me/hydration-entries/recent")
  getHydrationEntriesHistory(@Query() getHydrationEntriesHistoryDto: GetHydrationEntriesHistoryRequestDto) {
    return this.getHydrationEntriesHistoryUseCase.execute({
      from: getHydrationEntriesHistoryDto.from,
      to: getHydrationEntriesHistoryDto.to,
    })
  }
}
