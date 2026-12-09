import { ApiProperty } from "@nestjs/swagger"

export class HydrationGoalBreakdownDto {
  base!: number
  training!: number
  pregnancyOrLactation!: number

  @ApiProperty({ type: Number, nullable: true, description: "Acréscimo pelo clima; null sem clima aplicado no dia" })
  climate!: number | null

  @ApiProperty({ type: Number, nullable: true })
  maxApparentTemperatureInCelsius!: number | null
}
