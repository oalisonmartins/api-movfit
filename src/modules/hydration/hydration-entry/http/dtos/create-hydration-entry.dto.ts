import { Type } from "class-transformer"
import { IsDate, IsInt, IsOptional } from "class-validator"

import { CreateHydrationEntryOutput } from "../../application/types/create-hydration-entry.type"
import { HydrationEntryDto } from "./hydration-entry.dto"

export class CreateHydrationEntryRequestDto {
  @IsInt()
  @Type(() => Number)
  amountInMl: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  consumedAt?: Date
}

export class CreateHydrationEntryResponseDto implements CreateHydrationEntryOutput {
  hydrationEntry: HydrationEntryDto
}
