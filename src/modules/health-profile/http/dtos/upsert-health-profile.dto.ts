import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsBoolean, IsDate, IsEnum, IsNumber, IsOptional, IsPositive } from "class-validator"
import type { UpsertHealthProfileUseCaseInput } from "../../application/types/upsert-health-profile.type"
import { REPRODUCTIVE_STATUSES, type ReproductiveStatus } from "../../domain/enums/reproductive-status.enum"

export class UpsertHealthProfileRequestDto implements UpsertHealthProfileUseCaseInput {
  @ApiProperty({ description: "Consentimento explícito para o uso de dados de saúde (LGPD); precisa ser true" })
  @IsBoolean()
  hasConsented!: boolean

  @ApiProperty({ enum: REPRODUCTIVE_STATUSES })
  @IsEnum(REPRODUCTIVE_STATUSES)
  reproductiveStatus!: ReproductiveStatus

  @ApiPropertyOptional({ type: String, format: "date", nullable: true, description: "Obrigatória na gestação" })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  pregnancyDueDate?: Date | null

  @IsBoolean()
  hasDiabetes!: boolean

  @IsBoolean()
  hasKidneyDisease!: boolean

  @ApiPropertyOptional({ nullable: true, description: "Restrição de líquidos prescrita, no unitSystem do perfil" })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 1 })
  @IsPositive()
  @Type(() => Number)
  fluidRestriction?: number | null
}
