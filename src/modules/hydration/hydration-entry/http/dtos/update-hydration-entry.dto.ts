import { Type } from "class-transformer"
import { IsDate, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator"
import { UpdateHydrationEntryInput } from "../../application/types/update-hydration-entry.type"

export class UpdateHydrationEntryRequestDto implements Pick<UpdateHydrationEntryInput, "amountInMl" & "consumedAt"> {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  amountInMl?: number

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  consumedAt?: Date
}

export class UpdateHydrationEntryParamsDto
  implements Pick<UpdateHydrationEntryInput, "hydrationEntryId" & "hydrationLogId">
{
  @IsString()
  @IsNotEmpty()
  hydrationEntryId: string

  @IsString()
  @IsNotEmpty()
  hydrationLogId: string
}
