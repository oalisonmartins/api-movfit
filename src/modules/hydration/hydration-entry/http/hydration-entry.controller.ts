import { Body, Controller, Delete, Get, Patch, Post, Query, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger"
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
import { DeleteHydrationEntryQueryDto } from "./dtos/delete-hydration-entry.dto"
import { GetHydrationEntriesRequestDto, GetHydrationEntriesResponseDto } from "./dtos/get-hydration-entries.dto"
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
  @Post("hydration-entries/me")
  createHydrationEntry(@Body() createHydrationEntryRequestDto: CreateHydrationEntryRequestDto) {
    return this.createHydrationEntryUseCase.execute({
      amount: createHydrationEntryRequestDto.amount,
      consumedAt: createHydrationEntryRequestDto.consumedAt,
    })
  }

  @ApiOkResponse({})
  @Delete("hydration-entries/me")
  deleteHydrationEntry(@Query() deleteHydrationEntryDto: DeleteHydrationEntryQueryDto) {
    return this.deleteHydrationEntryUseCase.execute(deleteHydrationEntryDto)
  }

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({})
  @Patch("hydration-entries/me")
  updateHydrationEntry(@Body() updateHydrationEntryDto: UpdateHydrationEntryRequestDto) {
    return this.updateHydrationEntryUseCase.execute(updateHydrationEntryDto)
  }

  @RequireTimezone()
  @RequireUnitSystem()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: GetHydrationEntriesResponseDto })
  @Get("hydration-entries/me")
  getHydrationEntries(@Query() getHydrationEntriesDto: GetHydrationEntriesRequestDto) {
    return this.getHydrationEntriesUseCase.execute(getHydrationEntriesDto)
  }
}
