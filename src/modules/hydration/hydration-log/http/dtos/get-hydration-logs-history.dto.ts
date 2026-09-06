import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { GetHydrationLogsHistoryOutput } from "../../application/types/get-hydration-logs-history.type"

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

export class GetHydrationLogsHistoryResponseDto implements GetHydrationLogsHistoryOutput {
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
      consumptionDate: Date
    }[]
  }[]
}
