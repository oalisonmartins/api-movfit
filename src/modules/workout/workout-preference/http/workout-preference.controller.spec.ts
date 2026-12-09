import type { WorkoutPreference } from "../domain/entities/workout-preference.entity"
import { WorkoutPreferenceController } from "./workout-preference.controller"

const makeWorkoutPreference = (overrides: Partial<WorkoutPreference>): WorkoutPreference => ({
  id: "preference-1",
  userId: "user-1",
  experienceLevel: "BEGINNER",
  sessionsDuration: "SHORT",
  availableDaysPerWeek: 2,
  availableWeekDays: ["MONDAY", "THURSDAY"],
  availableTimePerDayInSeconds: 2400,
  emphasizedMuscles: [],
  trainingStyle: null,
  weeklyCardioMinutes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const makeSut = (workoutPreference: WorkoutPreference) => {
  const updateWorkoutPreferenceUseCase = { execute: jest.fn().mockResolvedValue(workoutPreference) }
  const sut = new WorkoutPreferenceController({} as never, {} as never, updateWorkoutPreferenceUseCase as never)

  return { sut, updateWorkoutPreferenceUseCase }
}

describe("WorkoutPreferenceController.updateWorkoutPreference", () => {
  it("forwards and returns trainingStyle and weeklyCardioMinutes", async () => {
    const { sut, updateWorkoutPreferenceUseCase } = makeSut(
      makeWorkoutPreference({ trainingStyle: "STRENGTH", weeklyCardioMinutes: 90 }),
    )

    const output = await sut.updateWorkoutPreference({ trainingStyle: "STRENGTH", weeklyCardioMinutes: 90 })

    expect(updateWorkoutPreferenceUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ trainingStyle: "STRENGTH", weeklyCardioMinutes: 90 }),
    )
    expect(output.workoutPreference).toMatchObject({ trainingStyle: "STRENGTH", weeklyCardioMinutes: 90 })
  })

  it("forwards null to clear both fields", async () => {
    const { sut, updateWorkoutPreferenceUseCase } = makeSut(makeWorkoutPreference({}))

    const output = await sut.updateWorkoutPreference({ trainingStyle: null, weeklyCardioMinutes: null })

    expect(updateWorkoutPreferenceUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ trainingStyle: null, weeklyCardioMinutes: null }),
    )
    expect(output.workoutPreference).toMatchObject({ trainingStyle: null, weeklyCardioMinutes: null })
  })
})
