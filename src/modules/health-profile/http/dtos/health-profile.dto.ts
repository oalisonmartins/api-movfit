import { ApiProperty } from "@nestjs/swagger"
import { UNIT_SYSTEMS, type UnitSystem } from "src/shared/enums/unit-system.enum"
import { REPRODUCTIVE_STATUSES, type ReproductiveStatus } from "../../domain/enums/reproductive-status.enum"
import type { HealthProfileHttpOutput } from "../presenters/health-profile.presenter"

export class HealthProfileDto implements HealthProfileHttpOutput {
  @ApiProperty({ enum: UNIT_SYSTEMS })
  unitSystem!: UnitSystem

  @ApiProperty({ enum: REPRODUCTIVE_STATUSES })
  reproductiveStatus!: ReproductiveStatus

  @ApiProperty({ type: String, format: "date", nullable: true })
  pregnancyDueDate!: Date | null

  hasDiabetes!: boolean
  hasKidneyDisease!: boolean

  @ApiProperty({
    type: Number,
    nullable: true,
    description: "Restrição de líquidos prescrita, no unitSystem do perfil",
  })
  fluidRestriction!: number | null

  consentedAt!: Date
}

export class HealthProfileResponseDto {
  healthProfile!: HealthProfileDto
}
