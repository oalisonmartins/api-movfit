export const WORKOUT_PLAN_MODES = ["BASIC", "ADVANCED"] as const

export type WorkoutPlanMode = (typeof WORKOUT_PLAN_MODES)[number]

export const DEFAULT_WORKOUT_PLAN_MODE: WorkoutPlanMode = "ADVANCED"
