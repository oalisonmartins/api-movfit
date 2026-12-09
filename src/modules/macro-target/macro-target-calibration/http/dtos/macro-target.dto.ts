import { ApiProperty } from "@nestjs/swagger"
import {
  MACRO_TARGET_CALIBRATION_METHODS,
  type MacroTargetCalibrationMethod,
} from "src/modules/macro-target/domain/enums/macro-target-calibration-method.enum"
import {
  MACRO_TARGET_CONFIDENCE_LEVELS,
  type MacroTargetConfidenceLevel,
} from "src/modules/macro-target/domain/enums/macro-target-confidence-level.enum"
import {
  MACRO_TARGET_MISSING_DATA,
  type MacroTargetMissingData,
} from "src/modules/macro-target/domain/enums/macro-target-missing-data.enum"
import { UNIT_SYSTEMS, type UnitSystem } from "src/shared/enums/unit-system.enum"

export class DailyCaloriesDto {
  calories!: number
  carbohydratesInGrams!: number
}

export class MacroTargetValuesDto {
  id!: string
  calories!: number
  proteinsInGrams!: number
  carbohydratesInGrams!: number
  fatsInGrams!: number
  fibersInGrams!: number
  addedSugarsInGrams!: number
  totalSugarsInGrams!: number

  @ApiProperty({ type: DailyCaloriesDto, nullable: true, description: "Só com metas por dia ativadas" })
  trainingDay!: DailyCaloriesDto | null

  @ApiProperty({ type: DailyCaloriesDto, nullable: true, description: "Só com metas por dia ativadas" })
  restDay!: DailyCaloriesDto | null
}

export class MacroTargetCalculationDto {
  basalMetabolicRateInKcal!: number
  maintenanceInKcal!: number

  @ApiProperty({ description: "Variação de peso esperada por semana, no unitSystem do perfil (negativa = perda)" })
  expectedWeeklyWeightChange!: number
}

export class MacroTargetConfidenceDto {
  @ApiProperty({ enum: MACRO_TARGET_CONFIDENCE_LEVELS })
  level!: MacroTargetConfidenceLevel

  @ApiProperty({ enum: MACRO_TARGET_MISSING_DATA, isArray: true, description: "O que informar para subir a confiança" })
  missingData!: MacroTargetMissingData[]
}

export class MacroTargetSettingsDto {
  allowsEvolutionSuggestions!: boolean
  usesTrainingDayTargets!: boolean
  isCalibrated!: boolean

  @ApiProperty({ type: Date, nullable: true })
  calibratedAt!: Date | null
}

export class MacroTargetSuggestionDto {
  id!: string

  @ApiProperty({ enum: MACRO_TARGET_CALIBRATION_METHODS })
  method!: MacroTargetCalibrationMethod

  currentCalories!: number
  suggestedCalories!: number
  observedWeeklyWeightChange!: number
  expectedWeeklyWeightChange!: number

  @ApiProperty({ type: Number, nullable: true })
  averageDailyIntakeInKcal!: number | null

  @ApiProperty({ description: "Pesagens usadas na tendência do peso" })
  weighInCount!: number

  @ApiProperty({ description: "Dias com alimentação registrada no período analisado" })
  loggedDaysCount!: number

  @ApiProperty({ description: "Dias analisados, da primeira pesagem da janela até o dia da sugestão" })
  windowInDays!: number

  createdAt!: Date
}

export class MacroTargetResponseDto {
  @ApiProperty({ enum: UNIT_SYSTEMS })
  unitSystem!: UnitSystem

  macroTarget!: MacroTargetValuesDto
  calculation!: MacroTargetCalculationDto
  confidence!: MacroTargetConfidenceDto
  settings!: MacroTargetSettingsDto

  @ApiProperty({ type: MacroTargetSuggestionDto, nullable: true })
  pendingSuggestion!: MacroTargetSuggestionDto | null
}
