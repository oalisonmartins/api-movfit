import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import {
  GetHydrationEntriesHistoryInput,
  GetHydrationEntriesHistoryOutput,
} from "../../application/types/get-hydration-entries-history.type"

export class GetHydrationEntriesHistoryRequestDto implements GetHydrationEntriesHistoryInput {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class GetHydrationEntriesHistoryResponseDto implements GetHydrationEntriesHistoryOutput {
  hydrationEntries: {
    hydrationLogId: string
    id: string
    userId: string
    amountConsumedInMl: number
    dateOfConsumption: Date
  }[]
}
