import { CreateHydrationLogResponse } from "../../application/types/create-hydration-log.type"

export class CreateHydrationLogResponseDto implements CreateHydrationLogResponse {
  hydrationLog: {
    id: string
    userId: string
    date: Date
    targetConsumptionInMl: number
    totalConsumedInMl: number
  }
}
