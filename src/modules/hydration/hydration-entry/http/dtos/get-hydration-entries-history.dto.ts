import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import {
  GetHydrationEntriesHistoryInput,
  GetHydrationEntriesHistoryOutput,
} from "../../application/types/get-hydration-entries-history.type"
import { HydrationEntriesHistoryHttpOutput } from "../presenters/hydration-entries-history.presenter"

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
  hydrationEntries: HydrationEntriesHistoryHttpOutput
}
