export const EMPHASIZED_MUSCLES = [
  "CHEST",
  "BACK",
  "SHOULDERS",
  "BICEPS",
  "TRICEPS",
  "FOREARMS",
  "CORE",
  "GLUTES",
  "QUADRICEPS",
  "HAMSTRINGS",
  "CALVES",
  "LOWER_BACK",
] as const;

export type EmphasizedMuscle = (typeof EMPHASIZED_MUSCLES)[number];
