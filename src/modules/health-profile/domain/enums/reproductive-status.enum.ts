export const REPRODUCTIVE_STATUSES = ["NONE", "PREGNANT", "LACTATING"] as const

export type ReproductiveStatus = (typeof REPRODUCTIVE_STATUSES)[number]
