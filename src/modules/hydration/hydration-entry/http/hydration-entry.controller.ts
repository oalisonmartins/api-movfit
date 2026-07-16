import { Body, Controller, Post } from "@nestjs/common";
import { ApiCreatedResponse } from "@nestjs/swagger";
import { AddHydrationEntryUsecase } from "src/modules/hydration/hydration-entry/application/usecases/add-hydration-entry.usecase";
import {
  AddHydrationEntryRequestDto,
  AddHydrationEntryResponseDto,
} from "src/modules/hydration/hydration-entry/http/dtos/add-hydration-entry.dto";

@Controller("hydrations/entries")
export class HydrationEntryController {
  constructor(private readonly addHydrationEntryUsecase: AddHydrationEntryUsecase) {}

  @ApiCreatedResponse({ type: AddHydrationEntryResponseDto })
  @Post()
  addHydrationEntry(@Body() addHydrationEntryDto: AddHydrationEntryRequestDto) {
    return this.addHydrationEntryUsecase.execute(addHydrationEntryDto.amountConsumedInMl);
  }
}
