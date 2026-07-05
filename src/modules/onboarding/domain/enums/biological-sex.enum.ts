export const BIOLOGICAL_SEXES = ["MALE", "FEMALE"] as const;

export type BiologicalSex = (typeof BIOLOGICAL_SEXES)[number];
