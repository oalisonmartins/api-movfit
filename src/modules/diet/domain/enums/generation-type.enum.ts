export const GENERATION_TYPES = ["AUTO", "MANUAL"] as const;

export type GenerationType = (typeof GENERATION_TYPES)[number];
