import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { GetHydrationLogsHistoryResponse } from "../../application/types/get-hydration-logs-history.type"

export class GetHydrationLogsHistoryRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetHydrationLogsHistoryResponseDto implements GetHydrationLogsHistoryResponse {
  hydrationLogs: {
    id: string
    userId: string
    date: Date
    targetConsumptionInMl: number
    totalConsumedInMl: number
    hydrationEntries: {
      id: string
      consumedAt: Date
      amountConsumedInMl: number
    }[]
  }[]
}
