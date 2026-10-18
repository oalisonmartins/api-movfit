export const GOALS = ["LOSE_FAT", "GAIN_MUSCLE", "RECOMPOSITION", "MAINTENANCE"] as const

export type Goal = (typeof GOALS)[number]
