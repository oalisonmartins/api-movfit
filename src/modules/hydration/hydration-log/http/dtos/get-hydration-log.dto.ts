import { IsDate, IsOptional } from "class-validator"
import { TransformDate } from "src/common/decorators/transform-date.decorator"
import { GetHydrationLogResponse } from "../../application/types/get-hydration-log.type"

export class GetHydrationLogRequestDto {
  @IsOptional()
  @IsDate()
  @TransformDate()
  date?: Date
}

export class GetHydrationLogResponseDto implements GetHydrationLogResponse {
  hydrationLog: {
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
  }
}
