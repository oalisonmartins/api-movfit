export const WEIGHT_CHANGE_PACES = ["SLOW", "MODERATE", "FAST"] as const

export type WeightChangePace = (typeof WEIGHT_CHANGE_PACES)[number]
