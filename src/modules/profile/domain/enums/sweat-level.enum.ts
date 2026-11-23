export const SWEAT_LEVELS = ["LOW", "MEDIUM", "HIGH"] as const

export type SweatLevel = (typeof SWEAT_LEVELS)[number]
