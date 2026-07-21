import { IsDate } from "class-validator"
import { TransformDate } from "src/common/decorators/transform-date.decorator"
import { GetHydrationLogHistoryResponse } from "../../application/types/get-hydration-log-history.type"

export class GetHydrationLogHistoryRequestDto {
  @IsDate()
  @TransformDate()
  from: Date

  @IsDate()
  @TransformDate()
  to: Date
}

export class GetHydrationLogHistoryResponseDto implements GetHydrationLogHistoryResponse {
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
