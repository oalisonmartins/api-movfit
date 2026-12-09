import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateHydrationEntryUseCase } from "src/modules/hydration/hydration-entry/application/use-cases/create-hydration-entry.use-case"
import {
  CreateHydrationEntryRequestDto,
  CreateHydrationEntryResponseDto,
} from "src/modules/hydration/hydration-entry/http/dtos/create-hydration-entry.dto"
import { DeleteHydrationEntryUseCase } from "../application/use-cases/delete-hydration-entry.use-case"
import { GetHydrationEntriesUseCase } from "../application/use-cases/get-hydration-entries.use-case"
import { UpdateHydrationEntryUseCase } from "../application/use-cases/update-hydration-entry.use-case"
import { GetHydrationEntriesRequestDto, GetHydrationEntriesResponseDto } from "./dtos/get-hydration-entries.dto"
import { HydrationEntryParamDto } from "./dtos/hydration-entry-param.dto"
import { UpdateHydrationEntryRequestDto } from "./dtos/update-hydration-entry.dto"

@Controller()
export class HydrationEntryController {
  constructor(
    private readonly createHydrationEntryUseCase: CreateHydrationEntryUseCase,
    private readonly deleteHydrationEntryUseCase: DeleteHydrationEntryUseCase,
    private readonly updateHydrationEntryUseCase: UpdateHydrationEntryUseCase,
    private readonly getHydrationEntriesUseCase: GetHydrationEntriesUseCase,
  ) {}

  @ApiCreatedResponse({ type: CreateHydrationEntryResponseDto })
  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_HYDRATION_ENTRY"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Post("hydration-entries")
  createHydrationEntry(@Body() createHydrationEntryRequestDto: CreateHydrationEntryRequestDto) {
    return this.createHydrationEntryUseCase.execute({
      amount: createHydrationEntryRequestDto.amount,
      consumedAt: createHydrationEntryRequestDto.consumedAt,
    })
  }

  @ApiOkResponse({ description: "Empty response body" })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["HYDRATION_ENTRY_NOT_FOUND"] })
  @Delete("hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId")
  deleteHydrationEntry(@Param() hydrationEntryParamDto: HydrationEntryParamDto) {
    return this.deleteHydrationEntryUseCase.execute(hydrationEntryParamDto)
  }

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ description: "Empty response body" })
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "INVALID_HYDRATION_ENTRY"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["HYDRATION_ENTRY_NOT_FOUND", "HYDRATION_LOG_NOT_FOUND"],
  })
  @Patch("hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId")
  updateHydrationEntry(
    @Param() hydrationEntryParamDto: HydrationEntryParamDto,
    @Body() updateHydrationEntryDto: UpdateHydrationEntryRequestDto,
  ) {
    return this.updateHydrationEntryUseCase.execute({ ...hydrationEntryParamDto, ...updateHydrationEntryDto })
  }

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetHydrationEntriesResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR", "INVALID_HYDRATION_RANGE"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("hydration-entries/me")
  getHydrationEntries(@Query() getHydrationEntriesDto: GetHydrationEntriesRequestDto) {
    return this.getHydrationEntriesUseCase.execute(getHydrationEntriesDto)
  }
}
