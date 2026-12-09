import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDate, IsEnum, IsInt, Max, Min, ValidateNested } from "class-validator"
import type { UpsertDailyStepCountsUseCaseInput } from "../../application/types/upsert-daily-step-counts.type"
import { STEP_COUNT_SOURCES, type StepCountSource } from "../../domain/enums/step-count-source.enum"

export class DailyStepCountRequestDto {
  @ApiProperty({ type: String, format: "date" })
  @IsDate()
  @Type(() => Date)
  date!: Date

  @IsInt()
  @Min(0)
  @Max(100000)
  @Type(() => Number)
  steps!: number

  @ApiProperty({ enum: STEP_COUNT_SOURCES })
  @IsEnum(STEP_COUNT_SOURCES)
  source!: StepCountSource
}

export class UpsertDailyStepCountsRequestDto implements UpsertDailyStepCountsUseCaseInput {
  @ApiProperty({ type: [DailyStepCountRequestDto], minItems: 1, maxItems: 31 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(31)
  @ValidateNested({ each: true })
  @Type(() => DailyStepCountRequestDto)
  days!: DailyStepCountRequestDto[]
}
