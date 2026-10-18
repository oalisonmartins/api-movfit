import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsDate, IsEnum, IsNumber, IsOptional, Max, Min, ValidateNested } from "class-validator"
import {
  BODY_MEASUREMENT_SITES,
  type BodyMeasurementSite,
} from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import type {
  BodyMeasurementInput,
  CreateBodyMeasurementLogInput,
  CreateBodyMeasurementLogOutput,
} from "../../application/types/create-body-measurement-log.type"
import { BodyMeasurementLogDto } from "./body-measurement-log.dto"

const MIN_MEASUREMENT_IN_CM = 1 as const
const MAX_MEASUREMENT_IN_CM = 300 as const

export class BodyMeasurementRequestDto implements BodyMeasurementInput {
  @IsEnum(BODY_MEASUREMENT_SITES)
  site: BodyMeasurementSite

  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @Min(MIN_MEASUREMENT_IN_CM)
  @Max(MAX_MEASUREMENT_IN_CM)
  valueInCm: number
}

export class CreateBodyMeasurementLogRequestDto implements CreateBodyMeasurementLogInput {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(BODY_MEASUREMENT_SITES.length)
  @ValidateNested({ each: true })
  @Type(() => BodyMeasurementRequestDto)
  measurements?: BodyMeasurementRequestDto[]
}

export class CreateBodyMeasurementLogResponseDto implements CreateBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLogDto
}
