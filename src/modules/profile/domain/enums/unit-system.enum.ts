export const UNIT_SYSTEMS = ["IMPERIAL", "METRIC"] as const

export type UnitSystem = (typeof UNIT_SYSTEMS)[number]
