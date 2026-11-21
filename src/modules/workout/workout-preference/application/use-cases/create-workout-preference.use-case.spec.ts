import { Test } from "@nestjs/testing"
import { WorkoutPreferenceAlreadyExistsError } from "src/modules/workout/application/errors/workout-preference-already-exists.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPreferenceRepository } from "../../domain/repositories/workout-preference.repository"
import { CreateWorkoutPreferenceUseCase } from "./create-workout-preference.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockImplementation((userId: string, input: object) => ({ id: "preference-1", userId, ...input })),
  }

  const module = await Test.createTestingModule({
    providers: [
      CreateWorkoutPreferenceUseCase,
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(CreateWorkoutPreferenceUseCase), workoutPreferenceRepository }
}

describe("CreateWorkoutPreferenceUseCase", () => {
  it("persists the chosen week days and derives the days per week", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()

    await sut.execute({
      experienceLevel: "BEGINNER",
      sessionsDuration: "SHORT",
      availableTimePerDayInSeconds: 2400,
      availableWeekDays: ["THURSDAY", "TUESDAY"],
    })

    expect(workoutPreferenceRepository.create).toHaveBeenCalledWith(
      USER_ID,
      expect.objectContaining({ availableDaysPerWeek: 2, availableWeekDays: ["TUESDAY", "THURSDAY"] }),
    )
  })

  it("throws when the user already has a workout preference", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()
    workoutPreferenceRepository.findOne.mockResolvedValue({ id: "preference-1" })

    await expect(
      sut.execute({
        experienceLevel: "BEGINNER",
        sessionsDuration: "SHORT",
        availableTimePerDayInSeconds: 2400,
        availableDaysPerWeek: 3,
      }),
    ).rejects.toBeInstanceOf(WorkoutPreferenceAlreadyExistsError)
  })
})
