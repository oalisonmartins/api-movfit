import { Type } from "class-transformer"
import { IsDate, IsOptional } from "class-validator"
import { GetHydrationLogOutput } from "../../application/types/get-hydration-log.type"
import { HydrationLogDto } from "./hydration-log.dto"

export class GetHydrationLogRequestDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date
}

export class GetHydrationLogResponseDto implements GetHydrationLogOutput {
  hydrationLog: HydrationLogDto
}
