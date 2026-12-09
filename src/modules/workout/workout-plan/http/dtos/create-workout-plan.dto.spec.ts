import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { WEEK_DAYS } from "../../domain/enums/week-day.enum"
import { CreateWorkoutPlanRequestDto } from "./create-workout-plan.dto"

const invalidProperties = (body: object) =>
  validateSync(plainToInstance(CreateWorkoutPlanRequestDto, body)).map(error => error.property)

const exercise = { name: "Supino", order: 0, targetSets: 3, minReps: 8, maxReps: 12, restTimeInSeconds: 90 }
const day = (overrides: object = {}) => ({
  name: "Peito",
  isRest: false,
  estimatedDurationInSeconds: 3600,
  weekDay: WEEK_DAYS[0],
  exercises: [exercise],
  ...overrides,
})
const repeat = <T>(item: T, times: number): T[] => Array.from({ length: times }, () => item)

describe("CreateWorkoutPlanRequestDto limits", () => {
  it("accepts a plan at the limits", () => {
    const body = { name: "x".repeat(100), workoutDays: repeat(day({ exercises: repeat(exercise, 30) }), 7) }

    expect(invalidProperties(body)).toEqual([])
  })

  it.each([
    ["more than 7 days", { name: "Plano", workoutDays: repeat(day(), 8) }, "workoutDays"],
    ["a plan name over 100 characters", { name: "x".repeat(101), workoutDays: [day()] }, "name"],
    ["a day name over 100 characters", { name: "Plano", workoutDays: [day({ name: "x".repeat(101) })] }, "workoutDays"],
    [
      "more than 30 exercises in a day",
      { name: "Plano", workoutDays: [day({ exercises: repeat(exercise, 31) })] },
      "workoutDays",
    ],
    [
      "an exercise name over 100 characters",
      { name: "Plano", workoutDays: [day({ exercises: [{ ...exercise, name: "x".repeat(101) }] })] },
      "workoutDays",
    ],
  ])("rejects %s", (_label, body, field) => {
    expect(invalidProperties(body)).toContain(field)
  })
})
