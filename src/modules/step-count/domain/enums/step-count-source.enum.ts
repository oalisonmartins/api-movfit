export const STEP_COUNT_SOURCES = ["APPLE_HEALTH", "HEALTH_CONNECT"] as const

export type StepCountSource = (typeof STEP_COUNT_SOURCES)[number]
