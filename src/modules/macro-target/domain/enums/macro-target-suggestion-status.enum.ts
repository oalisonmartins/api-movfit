export const MACRO_TARGET_SUGGESTION_STATUSES = ["PENDING", "ACCEPTED", "REJECTED", "EXPIRED"] as const

export type MacroTargetSuggestionStatus = (typeof MACRO_TARGET_SUGGESTION_STATUSES)[number]
