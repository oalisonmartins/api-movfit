export const BODY_MEASUREMENT_SITES = [
  "NECK",
  "CHEST",
  "BACK",
  "SHOULDERS",
  "BICEPS",
  "TRICEPS",
  "FOREARMS",
  "ABDOMEN",
  "WAIST",
  "HIPS",
  "CORE",
  "GLUTES",
  "QUADRICEPS",
  "HAMSTRINGS",
  "CALVES",
  "LOWER_BACK",
] as const

export type BodyMeasurementSite = (typeof BODY_MEASUREMENT_SITES)[number]
