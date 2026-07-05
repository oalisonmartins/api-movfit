export const DIET_GOALS = ["BULKING", "CUTTING", "WEIGHT_LOSS", "MAINTENANCE"] as const;

export type DietGoal = (typeof DIET_GOALS)[number];
