import type { MacroTargetConfidenceLevel } from "../../domain/enums/macro-target-confidence-level.enum"
import type { MacroTargetMissingData } from "../../domain/enums/macro-target-missing-data.enum"

export interface MacroTargetConfidence {
  level: MacroTargetConfidenceLevel
  missingData: MacroTargetMissingData[]
}
