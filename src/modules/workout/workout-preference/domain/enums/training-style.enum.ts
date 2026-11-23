export const TRAINING_STYLES = ["STRENGTH", "CARDIO", "MIXED"] as const

export type TrainingStyle = (typeof TRAINING_STYLES)[number]
