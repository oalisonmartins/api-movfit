import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { GetHydrationEntriesHistoryRequest } from "../../application/types/get-hydration-entries-history.type"

export class GetHydrationEntriesHistoryRequestDto implements GetHydrationEntriesHistoryRequest {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}
