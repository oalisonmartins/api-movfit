import type { MealKind } from "../../../domain/enums/meal-kind.enum"

const HOUR_IN_SECONDS = 3600

const MEAL_KIND_WINDOWS: ReadonlyArray<{ startsAtHour: number; kind: MealKind }> = [
  { startsAtHour: 4, kind: "BREAKFAST" },
  { startsAtHour: 10, kind: "MORNING_SNACK" },
  { startsAtHour: 11.5, kind: "LUNCH" },
  { startsAtHour: 15, kind: "AFTERNOON_SNACK" },
  { startsAtHour: 18.5, kind: "DINNER" },
  { startsAtHour: 22, kind: "SUPPER" },
]

export const classifyMealKind = (scheduledTimeInSeconds: number): MealKind => {
  const hour = scheduledTimeInSeconds / HOUR_IN_SECONDS

  if (hour < MEAL_KIND_WINDOWS[0].startsAtHour) return "SUPPER"

  return MEAL_KIND_WINDOWS.findLast(window => hour >= window.startsAtHour)?.kind ?? "SUPPER"
}
