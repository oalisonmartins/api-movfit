import { Type } from "class-transformer"
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator"
import { UpdateHydrationEntryInput } from "../../application/types/update-hydration-entry.type"

export class UpdateHydrationEntryRequestDto implements Pick<UpdateHydrationEntryInput, "amount" | "consumedAt"> {
  @IsOptional()
  // Em ml (METRIC) ou fl oz (IMPERIAL).
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount?: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  consumedAt?: Date

  @IsString()
  @IsNotEmpty()
  hydrationEntryId: string

  @IsString()
  @IsNotEmpty()
  hydrationLogId: string
}
