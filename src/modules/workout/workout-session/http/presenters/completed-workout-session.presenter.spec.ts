import { CompletedWorkoutSessionPresenter } from "./completed-workout-session.presenter"

describe("CompletedWorkoutSessionPresenter", () => {
  it("uses the key for system set types and converts the weight to the user unit system", () => {
    const output = CompletedWorkoutSessionPresenter.toHttp(
      {
        id: "session-1",
        clientId: "session-local-1",
        userId: "user-1",
        workoutPlanId: "plan-1",
        workoutDayId: "day-1",
        name: "Peito e tríceps",
        startedAt: new Date("2026-11-20T10:00:00.000Z"),
        completedAt: new Date("2026-11-20T11:00:00.000Z"),
        totalRestedTimeInSeconds: 600,
        createdAt: new Date("2026-11-20T11:00:01.000Z"),
        exercises: [
          {
            workoutExerciseId: "exercise-1",
            name: "Supino reto",
            isBodyweight: false,
            restTimeInSeconds: 90,
            sets: [
              {
                id: "set-1",
                order: 0,
                typeId: "system-normal",
                typeKey: "NORMAL",
                isPlanned: true,
                reps: 10,
                weightInKg: 45.359237,
                repsInReserve: 2,
                notes: null,
                completedAt: new Date("2026-11-20T10:05:00.000Z"),
              },
              {
                id: "set-2",
                order: 1,
                typeId: "custom-type-1",
                typeKey: null,
                isPlanned: false,
                reps: 6,
                weightInKg: null,
                repsInReserve: null,
                notes: "Rest-pause",
                completedAt: null,
              },
            ],
          },
        ],
      },
      "IMPERIAL",
    )

    expect(output.exercises[0].sets[0]).toMatchObject({ typeId: "NORMAL", weight: 100 })
    expect(output.exercises[0].sets[1]).toMatchObject({ typeId: "custom-type-1", weight: null })
    expect(output).not.toHaveProperty("userId")
  })
})
