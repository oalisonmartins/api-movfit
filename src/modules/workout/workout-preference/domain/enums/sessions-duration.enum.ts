export const SESSIONS_DURATIONS = ["SHORT", "MEDIUM", "LONG"] as const

export type SessionsDuration = (typeof SESSIONS_DURATIONS)[number]
