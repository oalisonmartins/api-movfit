export const FITNESS_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export type FitnessLevel = (typeof FITNESS_LEVELS)[number];
