import { Transform, Type } from "class-transformer"
import { ArrayMaxSize, ArrayUnique, IsArray, IsDate, IsEnum, IsOptional } from "class-validator"
import {
  BODY_MEASUREMENT_SITES,
  type BodyMeasurementSite,
} from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import type {
  GetBodyMeasurementEvolutionInput,
  GetBodyMeasurementEvolutionOutput,
} from "../../application/types/get-body-measurement-evolution.type"
import type { BodyMeasurementEvolutionHttpOutput } from "../presenters/body-measurement-evolution.presenter"

export class GetBodyMeasurementsEvolutionRequestQueryDto implements GetBodyMeasurementEvolutionInput {
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(BODY_MEASUREMENT_SITES.length)
  @IsEnum(BODY_MEASUREMENT_SITES, { each: true })
  sites?: BodyMeasurementSite[]

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  from?: Date

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  to?: Date
}

export class SiteMeasurementRecordDto {
  id: string
  date: Date
  /** Valor em cm (METRIC) ou in (IMPERIAL). */
  value: number
}

export class SiteEvolutionSummaryDto {
  initialValue: number
  currentValue: number
  difference: number
  differenceInPercentage: number
}

export class SiteEvolutionDto {
  site: BodyMeasurementSite
  totalMeasurements: number
  summary: SiteEvolutionSummaryDto
  history: SiteMeasurementRecordDto[]
}

export class BodyMeasurementEvolutionDto implements BodyMeasurementEvolutionHttpOutput {
  unitSystem: UnitSystem
  totalSites: number
  sites: SiteEvolutionDto[]
}

export class GetBodyMeasurementEvolutionResponseDto implements GetBodyMeasurementEvolutionOutput {
  bodyMeasurementEvolution: BodyMeasurementEvolutionDto
}
