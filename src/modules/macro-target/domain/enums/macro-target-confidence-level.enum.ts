export const MACRO_TARGET_CONFIDENCE_LEVELS = ["LOW", "MEDIUM", "HIGH"] as const

export type MacroTargetConfidenceLevel = (typeof MACRO_TARGET_CONFIDENCE_LEVELS)[number]
