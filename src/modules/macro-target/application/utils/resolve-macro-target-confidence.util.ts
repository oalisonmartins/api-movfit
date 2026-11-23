import type { MacroTargetMissingData } from "../../domain/enums/macro-target-missing-data.enum"
import type { MacroTargetConfidence } from "../types/macro-target-confidence.type"

const MIN_PRECISION_DATA_FOR_MEDIUM = 2

interface ResolveMacroTargetConfidenceInput {
  hasBodyFatPercentage: boolean
  hasDailySteps: boolean
  hasTrainingStyle: boolean
  hasWeightChangePace: boolean
  isCalibrated: boolean
}

/**
 * Nível de confiança da meta: alto depois de calibrada pela evolução da pessoa; médio com pelo menos dois dados de
 * precisão (% de gordura, passos, estilo de treino, ritmo/data da meta); baixo só com os dados básicos.
 */
export const resolveMacroTargetConfidence = (input: ResolveMacroTargetConfidenceInput): MacroTargetConfidence => {
  const precisionData: [boolean, MacroTargetMissingData][] = [
    [input.hasBodyFatPercentage, "BODY_FAT_PERCENTAGE"],
    [input.hasDailySteps, "DAILY_STEPS"],
    [input.hasTrainingStyle, "TRAINING_STYLE"],
    [input.hasWeightChangePace, "WEIGHT_CHANGE_PACE"],
  ]

  const missingData = precisionData.filter(([isPresent]) => !isPresent).map(([, missing]) => missing)
  const presentCount = precisionData.length - missingData.length

  if (!input.isCalibrated) {
    missingData.push("EVOLUTION_CALIBRATION")
  }

  if (input.isCalibrated) return { level: "HIGH", missingData }
  if (presentCount >= MIN_PRECISION_DATA_FOR_MEDIUM) return { level: "MEDIUM", missingData }

  return { level: "LOW", missingData }
}
