import { Type } from "class-transformer"
import { IsDate, IsInt, IsOptional, IsString } from "class-validator"
import { UpdateHydrationEntryRequest } from "../../application/types/update-hydration-entry.type"

export class UpdateHydrationEntryRequestDto implements UpdateHydrationEntryRequest {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  amountConsumedInMl?: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfConsumption?: Date
}

export class UpdateHydrationEntryParamsDto {
  @IsString()
  hydrationEntryId: string

  @IsString()
  hydrationLogId: string
}
