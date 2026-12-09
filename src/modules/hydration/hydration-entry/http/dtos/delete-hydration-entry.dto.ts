import { Type } from "class-transformer"
import { IsNotEmpty, IsString } from "class-validator"

export class DeleteHydrationEntryQueryDto {
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  hydrationEntryId!: string

  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  hydrationLogId!: string
}
