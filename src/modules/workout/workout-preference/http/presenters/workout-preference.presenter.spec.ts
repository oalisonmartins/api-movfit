import { WorkoutPreferencePresenter } from "./workout-preference.presenter"

describe("WorkoutPreferencePresenter", () => {
  it("exposes the available week days", () => {
    const output = WorkoutPreferencePresenter.toHttp({
      id: "preference-1",
      userId: "user-1",
      experienceLevel: "BEGINNER",
      sessionsDuration: "SHORT",
      availableDaysPerWeek: 2,
      availableWeekDays: ["MONDAY", "THURSDAY"],
      availableTimePerDayInSeconds: 2400,
      emphasizedMuscles: [],
      trainingStyle: "STRENGTH",
      weeklyCardioMinutes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    expect(output).toEqual({
      id: "preference-1",
      experienceLevel: "BEGINNER",
      sessionsDuration: "SHORT",
      emphasizedMuscles: [],
      trainingStyle: "STRENGTH",
      weeklyCardioMinutes: null,
      availableDaysPerWeek: 2,
      availableWeekDays: ["MONDAY", "THURSDAY"],
      availableTimePerDayInSeconds: 2400,
    })
  })
})
