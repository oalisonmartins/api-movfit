import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import type {
  GetWeightEvolutionInput,
  GetWeightEvolutionOutput,
} from "../../application/types/get-weight-evolution.type"
import type { WeightEvolutionHttpOutput } from "../presenters/weight-evolution.presenter"
import type { WeightLogHttpOutput } from "../presenters/weight-log.presenter"

export class GetWeightEvolutionRequestDto implements GetWeightEvolutionInput {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class WeightLogDto implements WeightLogHttpOutput {
  id: string
  date: Date
  weightInKg: number
}

export class WeightEvolutionSummaryDto {
  initialWeightInKg: number
  currentWeightInKg: number
  differenceInKg: number
  differenceInPercentage: number
}

export class WeightEvolutionDto implements WeightEvolutionHttpOutput {
  totalLogs: number
  summary: WeightEvolutionSummaryDto | null
  history: WeightLogDto[]
}

export class GetWeightEvolutionResponseDto implements GetWeightEvolutionOutput {
  weightEvolution: WeightEvolutionDto
}
