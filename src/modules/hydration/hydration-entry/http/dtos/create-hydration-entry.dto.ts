import { Type } from "class-transformer"
import { IsDate, IsNumber, IsOptional, IsPositive } from "class-validator"

import { CreateHydrationEntryOutput } from "../../application/types/create-hydration-entry.type"
import { HydrationEntryDto } from "./hydration-entry.dto"

export class CreateHydrationEntryRequestDto {
  // Em ml (METRIC) ou fl oz (IMPERIAL).
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  consumedAt?: Date
}

export class CreateHydrationEntryResponseDto implements CreateHydrationEntryOutput {
  hydrationEntry: HydrationEntryDto
}
