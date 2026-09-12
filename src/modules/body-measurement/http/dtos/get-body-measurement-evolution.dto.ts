import { Transform, Type } from "class-transformer"
import { ArrayMaxSize, ArrayUnique, IsArray, IsDate, IsEnum, IsOptional } from "class-validator"
import {
  EMPHASIZED_MUSCLES,
  type EmphasizedMuscle,
} from "src/modules/workout/workout-preference/domain/enums/emphasized-muscle.enum"
import type {
  GetBodyMeasurementEvolutionInput,
  GetBodyMeasurementEvolutionOutput,
} from "../../application/types/get-body-measurement-evolution.type"
import type { BodyMeasurementEvolutionHttpOutput } from "../presenters/body-measurement-evolution.presenter"

export class GetBodyMeasurementEvolutionRequestDto implements GetBodyMeasurementEvolutionInput {
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(EMPHASIZED_MUSCLES.length)
  @IsEnum(EMPHASIZED_MUSCLES, { each: true })
  muscles?: EmphasizedMuscle[]

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class MuscleMeasurementRecordDto {
  id: string
  date: Date
  valueInCm: number
}

export class MuscleEvolutionSummaryDto {
  initialValueInCm: number
  currentValueInCm: number
  differenceInCm: number
  differenceInPercentage: number
}

export class MuscleEvolutionDto {
  muscle: EmphasizedMuscle
  totalMeasurements: number
  summary: MuscleEvolutionSummaryDto
  history: MuscleMeasurementRecordDto[]
}

export class BodyMeasurementEvolutionDto implements BodyMeasurementEvolutionHttpOutput {
  totalMuscles: number
  muscles: MuscleEvolutionDto[]
}

export class GetBodyMeasurementEvolutionResponseDto implements GetBodyMeasurementEvolutionOutput {
  bodyMeasurementEvolution: BodyMeasurementEvolutionDto
}
