import { Type } from "class-transformer"
import { IsNumber, Max, Min } from "class-validator"
import type { UpdateProfileLocationUseCaseInput } from "../../application/types/update-profile-location.type"

export class UpdateProfileLocationRequestDto implements UpdateProfileLocationUseCaseInput {
  @IsNumber()
  @Min(-90)
  @Max(90)
  @Type(() => Number)
  latitude!: number

  @IsNumber()
  @Min(-180)
  @Max(180)
  @Type(() => Number)
  longitude!: number
}
