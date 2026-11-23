export const MACRO_TARGET_CALIBRATION_METHODS = ["INTAKE_BALANCE", "WEIGHT_TREND"] as const

export type MacroTargetCalibrationMethod = (typeof MACRO_TARGET_CALIBRATION_METHODS)[number]
