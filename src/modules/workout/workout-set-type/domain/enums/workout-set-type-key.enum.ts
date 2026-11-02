export const WORKOUT_SET_TYPE_KEYS = ["WARM_UP", "FEEDER", "NORMAL", "DROP_SET", "FAILURE"] as const

export type WorkoutSetTypeKey = (typeof WORKOUT_SET_TYPE_KEYS)[number]

export const DEFAULT_WORKOUT_SET_TYPE_KEY: WorkoutSetTypeKey = "NORMAL"
