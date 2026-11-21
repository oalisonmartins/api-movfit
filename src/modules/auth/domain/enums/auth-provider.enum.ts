export const AUTH_PROVIDERS = ["APPLE", "GOOGLE"] as const

export type AuthProvider = (typeof AUTH_PROVIDERS)[number]
