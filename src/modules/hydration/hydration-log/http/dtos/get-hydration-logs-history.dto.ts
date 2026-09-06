import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { HydrationEntryHttpOutput } from "src/modules/hydration/hydration-entry/http/presenters/hydration-entry.presenter"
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
    hydrationEntries: HydrationEntryHttpOutput[]
  }[]
}
