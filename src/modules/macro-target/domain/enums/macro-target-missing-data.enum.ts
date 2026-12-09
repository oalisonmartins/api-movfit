export const MACRO_TARGET_MISSING_DATA = [
  "BODY_FAT_PERCENTAGE",
  "DAILY_STEPS",
  "TRAINING_STYLE",
  "WEIGHT_CHANGE_PACE",
  "EVOLUTION_CALIBRATION",
] as const

export type MacroTargetMissingData = (typeof MACRO_TARGET_MISSING_DATA)[number]
