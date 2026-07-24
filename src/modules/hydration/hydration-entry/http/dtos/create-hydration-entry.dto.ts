import { Type } from "class-transformer"
import { IsDate, IsInt, IsOptional } from "class-validator"

import { CreateHydrationEntryResponse } from "../../application/types/create-hydration-entry.type"
import { HydrationEntryDto } from "./hydration-entry.dto"

export class CreateHydrationEntryRequestDto {
  @IsInt()
  @Type(() => Number)
  amountConsumedInMl: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfConsumption?: Date
}

export class CreateHydrationEntryResponseDto implements CreateHydrationEntryResponse {
  hydrationEntry: HydrationEntryDto
}
