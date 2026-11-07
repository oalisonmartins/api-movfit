export const WORKOUT_STREAK_DAY_STATUSES = ["COMPLETED", "MISSED", "PENDING", "REST"] as const

export type WorkoutStreakDayStatus = (typeof WORKOUT_STREAK_DAY_STATUSES)[number]
