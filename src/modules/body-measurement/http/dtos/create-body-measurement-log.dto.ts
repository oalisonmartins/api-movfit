import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  IsArray,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  ValidateNested,
} from "class-validator"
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

export class BodyMeasurementRequestDto implements BodyMeasurementInput {
  @IsEnum(BODY_MEASUREMENT_SITES)
  site: BodyMeasurementSite

  // Em cm (METRIC) ou in (IMPERIAL); a faixa válida é checada após a conversão para cm.
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @IsPositive()
  value: number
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
