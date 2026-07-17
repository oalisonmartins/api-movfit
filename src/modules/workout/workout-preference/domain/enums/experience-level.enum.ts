export const EXPERIENCE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]
