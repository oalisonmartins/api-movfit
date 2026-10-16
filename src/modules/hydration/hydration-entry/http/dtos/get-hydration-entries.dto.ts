import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"

export class GetHydrationEntriesRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetHydrationEntriesResponseDto {
  hydrationEntries: {
    hydrationLogId: string
    id: string
    userId: string
    amountConsumedInMl: number
    consumedAt: Date
  }[]
}
