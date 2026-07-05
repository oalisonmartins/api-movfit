export const WORKOUT_GOALS = ["HYPERTROPHY", "CUTTING", "FAT_LOSS"] as const;

export type WorkoutGoal = (typeof WORKOUT_GOALS)[number];
