import { IsNotEmpty, IsString } from "class-validator"

export class HydrationEntryParamDto {
  @IsString()
  @IsNotEmpty()
  hydrationLogId!: string

  @IsString()
  @IsNotEmpty()
  hydrationEntryId!: string
}
