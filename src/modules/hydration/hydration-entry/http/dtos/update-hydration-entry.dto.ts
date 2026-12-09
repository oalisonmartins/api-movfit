import { Type } from "class-transformer"
import { IsDate, IsNotEmpty, IsNumber, IsPositive, IsString } from "class-validator"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import { UpdateHydrationEntryInput } from "../../application/types/update-hydration-entry.type"

export class UpdateHydrationEntryRequestDto implements Pick<UpdateHydrationEntryInput, "amount" | "consumedAt"> {
  @IsOptionalNotNull()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount?: number

  @IsOptionalNotNull()
  @IsDate()
  @Type(() => Date)
  consumedAt?: Date

  @IsString()
  @IsNotEmpty()
  hydrationEntryId!: string

  @IsString()
  @IsNotEmpty()
  hydrationLogId!: string
}
