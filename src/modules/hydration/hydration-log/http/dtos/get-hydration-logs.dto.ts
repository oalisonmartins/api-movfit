import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"

export class GetHydrationLogsRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetHydrationLogsResponseDto {
  hydrationLogs: {
    id: string
    userId: string
    date: Date
    targetConsumptionInMl: number
    totalConsumedInMl: number
    hydrationEntries: {
      id: string
      userId: string
      hydrationLogId: string
      amountConsumedInMl: number
      consumedAt: Date
    }[]
  }[]
}
