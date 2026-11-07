import { WorkoutDay } from "src/modules/workout/domain/entities/workout-day.entity"
import { buildWorkoutStreakDays } from "./build-workout-streak-days.util"

const makeWorkoutDay = (weekDay: WorkoutDay["weekDay"], isRest = false) => ({ weekDay, isRest }) as WorkoutDay

const WORKOUT_DAYS = [
  makeWorkoutDay("MONDAY"),
  makeWorkoutDay("TUESDAY", true),
  makeWorkoutDay("WEDNESDAY"),
  makeWorkoutDay("THURSDAY"),
]

const build = (overrides: Partial<Parameters<typeof buildWorkoutStreakDays>[0]> = {}) =>
  buildWorkoutStreakDays({
    from: new Date("2026-01-05T00:00:00.000Z"),
    to: new Date("2026-01-08T00:00:00.000Z"),
    today: new Date("2026-01-08T00:00:00.000Z"),
    timezone: "UTC",
    workoutDays: WORKOUT_DAYS,
    completedAtDates: [],
    ...overrides,
  })

describe("buildWorkoutStreakDays", () => {
  it("resolves the week day and status of each calendar day", () => {
    const days = build({
      completedAtDates: [new Date("2026-01-05T10:00:00.000Z")],
    })

    expect(days.map(({ weekDay, status }) => ({ weekDay, status }))).toEqual([
      { weekDay: "MONDAY", status: "COMPLETED" },
      { weekDay: "TUESDAY", status: "REST" },
      { weekDay: "WEDNESDAY", status: "MISSED" },
      { weekDay: "THURSDAY", status: "PENDING" },
    ])
  })

  it("marks days without a plan day as rest", () => {
    const days = build({
      from: new Date("2026-01-09T00:00:00.000Z"),
      to: new Date("2026-01-09T00:00:00.000Z"),
      today: new Date("2026-01-12T00:00:00.000Z"),
    })

    expect(days).toEqual([{ date: new Date("2026-01-09T00:00:00.000Z"), weekDay: "FRIDAY", status: "REST" }])
  })

  it("keeps future training days pending", () => {
    const days = build({ today: new Date("2026-01-05T00:00:00.000Z") })

    expect(days.map(({ status }) => status)).toEqual(["PENDING", "REST", "PENDING", "PENDING"])
  })

  it("assigns a session to the calendar day of the user timezone", () => {
    const days = build({
      timezone: "America/Sao_Paulo",
      completedAtDates: [new Date("2026-01-06T01:30:00.000Z")],
    })

    expect(days[0].status).toBe("COMPLETED")
  })
})
